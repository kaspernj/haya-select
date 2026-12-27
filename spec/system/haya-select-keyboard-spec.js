import "velocious/build/src/testing/test.js"
import timeout from "awaitery/build/timeout.js"
import waitFor from "awaitery/build/wait-for.js"
import {Key} from "selenium-webdriver"
import {runSystemTest, setupSystemTestLifecycle} from "./system-test-lifecycle.js"

import HayaSelectSystemTestHelper from "../../src/system-test-helpers.js"

setupSystemTestLifecycle()

/**
 * Returns the `data-value` of the highlighted option inside an opened options
 * container, or `null` when no option is highlighted.
 * @param {object} systemTest Browser session used by the running spec.
 * @param {string} optionsContainerSelector Options container CSS selector.
 * @returns {Promise<string|null>} Highlighted option value.
 */
async function highlightedOptionValue(systemTest, optionsContainerSelector) {
  return await systemTest.getDriver().executeScript(
    `
      const container = document.querySelector(arguments[0])
      const highlighted = container && container.querySelector("[data-highlighted='true']")

      return highlighted ? highlighted.getAttribute("data-value") : null
    `,
    optionsContainerSelector
  )
}

/**
 * Waits until the highlighted option matches the expected value.
 * @param {object} systemTest Browser session used by the running spec.
 * @param {string} optionsContainerSelector Options container CSS selector.
 * @param {string} expectedValue Expected highlighted option value.
 * @returns {Promise<void>}
 */
async function waitForHighlightedOption(systemTest, optionsContainerSelector, expectedValue) {
  await waitFor({timeout: 5000}, async () => {
    const value = await highlightedOptionValue(systemTest, optionsContainerSelector)

    if (value !== expectedValue) {
      throw new Error(`Expected highlighted option '${expectedValue}', got: ${value}`)
    }
  })
}

/**
 * Waits until the select shows no opened state and no visible options remain.
 * Uses browser-layout checks instead of element lookups, because the shared
 * test driver's implicit wait makes absent-element queries block for seconds.
 * @param {object} systemTest Browser session used by the running spec.
 * @param {string} testId Wrapper `data-testid` around the select.
 * @returns {Promise<void>}
 */
async function waitForHayaSelectClosed(systemTest, testId) {
  await waitFor({timeout: 5000}, async () => {
    const state = await systemTest.getDriver().executeScript(
      `
        const root = document.querySelector("[data-testid='" + arguments[0] + "']")
        const select = root && root.querySelector("[data-testid='haya-select']")
        const opened = Boolean(select && select.getAttribute("data-opened") === "true")
        const isVisible = (element) => {
          const style = window.getComputedStyle(element)
          return style.display !== "none" && style.visibility !== "hidden" && element.getClientRects().length > 0
        }
        const containers = Array.from(document.querySelectorAll("[data-testid='haya-select/options-container']")).filter(isVisible)
        const options = Array.from(document.querySelectorAll("[data-testid='haya-select/option']")).filter(isVisible)

        return {opened, containers: containers.length, options: options.length}
      `,
      testId
    )

    if (state.opened || state.containers > 0 || state.options > 0) {
      throw new Error(`Expected ${testId} to close, got: ${JSON.stringify(state)}`)
    }
  })
}

/**
 * Waits until the current-option texts inside the wrapper match the expected
 * texts, using the same layout-based reasoning as the closed-state check.
 * @param {object} systemTest Browser session used by the running spec.
 * @param {string} testId Wrapper `data-testid` around the select.
 * @param {Array<string>} expectedTexts Expected current-option texts.
 * @returns {Promise<void>}
 */
async function waitForCurrentOptionTexts(systemTest, testId, expectedTexts) {
  await waitFor({timeout: 5000}, async () => {
    const texts = await systemTest.getDriver().executeScript(
      `
        const root = document.querySelector("[data-testid='" + arguments[0] + "']")
        const elements = root ? root.querySelectorAll("[data-testid='haya-select/current-option']") : []

        return Array.from(elements).map((element) => element.textContent.trim())
      `,
      testId
    )

    const matches = texts.length === expectedTexts.length && expectedTexts.every((expectedText, index) => texts[index].includes(expectedText))

    if (!matches) {
      throw new Error(`Expected ${testId} current options ${JSON.stringify(expectedTexts)}, got: ${JSON.stringify(texts)}`)
    }
  })
}

describe("HayaSelect keyboard navigation", () => {
  it("moves the highlight with arrow keys and picks it with enter", async () => {
    await timeout({errorMessage: "keyboard navigation test timed out: arrow keys and enter", timeout: 30000}, async () => {
      await runSystemTest(async (systemTest) => {
        const helper = new HayaSelectSystemTestHelper({systemTest, testId: "hayaSelectKeyboardRoot"})

        await systemTest.findByTestID("hayaSelectKeyboardRoot", {timeout: 5000})
        await helper.open()

        const optionsContainerSelector = await helper.optionsContainerSelector()
        const driver = systemTest.getDriver()

        await driver.actions().sendKeys(Key.ARROW_DOWN).perform()
        await waitForHighlightedOption(systemTest, optionsContainerSelector, "one")

        // The disabled "two" option is skipped
        await driver.actions().sendKeys(Key.ARROW_DOWN).perform()
        await waitForHighlightedOption(systemTest, optionsContainerSelector, "three")

        await driver.actions().sendKeys(Key.ARROW_UP).perform()
        await waitForHighlightedOption(systemTest, optionsContainerSelector, "one")

        await driver.actions().sendKeys(Key.ENTER).perform()

        await waitForHayaSelectClosed(systemTest, "hayaSelectKeyboardRoot")
        await waitForCurrentOptionTexts(systemTest, "hayaSelectKeyboardRoot", ["One"])
      }, {screen: "keyboard-navigation"})
    })
  })

  it("highlights the last option when pressing arrow up without a highlight", async () => {
    await timeout({errorMessage: "keyboard navigation test timed out: arrow up starts at the last option", timeout: 30000}, async () => {
      await runSystemTest(async (systemTest) => {
        const helper = new HayaSelectSystemTestHelper({systemTest, testId: "hayaSelectKeyboardRoot"})

        await systemTest.findByTestID("hayaSelectKeyboardRoot", {timeout: 5000})
        await helper.open()

        const optionsContainerSelector = await helper.optionsContainerSelector()

        await systemTest.getDriver().actions().sendKeys(Key.ARROW_UP).perform()
        await waitForHighlightedOption(systemTest, optionsContainerSelector, "four")

        await helper.clickSelectContainer()
        await waitForHayaSelectClosed(systemTest, "hayaSelectKeyboardRoot")
      }, {screen: "keyboard-navigation"})
    })
  })

  it("closes with escape without picking the highlighted option", async () => {
    await timeout({errorMessage: "keyboard navigation test timed out: escape closes", timeout: 30000}, async () => {
      await runSystemTest(async (systemTest) => {
        const helper = new HayaSelectSystemTestHelper({systemTest, testId: "hayaSelectKeyboardRoot"})

        await systemTest.findByTestID("hayaSelectKeyboardRoot", {timeout: 5000})
        await helper.open()

        const optionsContainerSelector = await helper.optionsContainerSelector()

        await systemTest.getDriver().actions().sendKeys(Key.ARROW_DOWN).perform()
        await waitForHighlightedOption(systemTest, optionsContainerSelector, "one")

        await systemTest.getDriver().actions().sendKeys(Key.ESCAPE).perform()

        await waitForHayaSelectClosed(systemTest, "hayaSelectKeyboardRoot")
        await waitForCurrentOptionTexts(systemTest, "hayaSelectKeyboardRoot", [])
      }, {screen: "keyboard-navigation"})
    })
  })
})