# haya-select

Just another select component for React Native + Web.

# API documentation

- [Documentation for the latest stable release](https://docs.expo.dev/versions/latest/sdk/haya-select/)
- [Documentation for the main branch](https://docs.expo.dev/versions/unversioned/sdk/haya-select/)

# Installation in managed Expo projects

For [managed](https://docs.expo.dev/archive/managed-vs-bare/) Expo projects, please follow the installation instructions in the [API documentation for the latest stable release](#api-documentation). If you follow the link and there is no documentation available then this library is not yet usable within managed projects &mdash; it is likely to be included in an upcoming Expo SDK release.

# Installation in bare React Native projects

For bare React Native projects, you must ensure that you have [installed and configured the `expo` package](https://docs.expo.dev/bare/installing-expo-modules/) before continuing.

### Add the package to your npm dependencies

```
npm install haya-select
```

### Configure for Android




### Configure for iOS

Run `npx pod-install` after installing the npm package.

# Usage

```jsx
import {View} from "react-native"
import React from "react"
import HayaSelect from "haya-select"

export default function ExampleSelect() {
  return (
    <View>
      <HayaSelect
        options={[
          {value: 1, text: "Option 1"},
          {value: 2, text: "Option 2"}
        ]}
      />
    </View>
  )
}
```

## Async options with pagination

When `options` is a callback, it can return either an array of options or an object with pagination metadata.

The callback receives the current `searchValue`, `page`, and optional `values` when loading default selections.

```jsx
<HayaSelect
  search
  options={async ({searchValue, page}) => {
    const response = await fetch(`/api/options?query=${searchValue}&page=${page}`)
    const data = await response.json()

    return {
      options: data.options,
      totalCount: data.totalCount,
      page: data.page,
      pageSize: data.pageSize
    }
  }}
/>
```

If `totalCount` and `page` are provided, the options list shows pagination controls with previous/next buttons, a page range around the current page, and a "Page X of Y" label that can be clicked to enter a page number manually.

## Closing multiple selects after a change

Multiple selects stay open after option clicks by default so users can pick several values quickly. Use `closeOnChange` for filter-style selects that update route params or otherwise re-render immediately after each selection.

```jsx
<HayaSelect
  closeOnChange
  multiple
  onChangeValue={setSelectedValues}
  options={options}
  values={selectedValues}
/>
```

## Keyboard navigation

While the dropdown is open on web, hardware keyboard keys navigate the option list:

- Arrow down and arrow up move the highlight to the next and previous selectable option. Disabled options and group headers are skipped. Without an existing highlight, arrow down starts at the first selectable option and arrow up at the last one; the highlight stays clamped at both ends.
- Enter picks the highlighted option, following the usual `multiple` and `closeOnChange` behavior.
- Escape closes the dropdown without picking anything.

The keys are handled while the dropdown is open, including while the search input has focus; arrow keys and Enter then navigate instead of editing the search text. The highlighted option is styled like hover, exposed as `data-highlighted` on the option element, and scrolled into view. Keys typed into the pagination input stay with that input.

Keyboard navigation is web-only: it listens for document keydown events in the capture phase, because React Native Web's `TextInput` stops keydown propagation during React's root delegation. Native platforms keep their pointer and touch interactions unchanged.

## System test helpers

Browser system-test suites can import helpers from the dedicated test-helper entrypoint:

```js
import {pickHayaSelectOption} from "haya-select/build/system-test-helpers.js"
```

The helper entrypoint exports:

- `pickHayaSelectOption(systemTest, testID, {optionText, optionValue, search})`
- `clickVisibleHayaSelectOption(systemTest, {optionValue})`
- `expectHayaSelectCurrentOptions(systemTest, testID, expectedTexts)`

## Mobile options sheet

HayaSelect opens options in a bottom sheet on mobile-sized screens by default. The sheet is used when the window width is 768px or less on web, iOS, and Android. It keeps the options list scrollable inside the sheet and places the search input at the bottom. When pagination is enabled, the pagination controls stay fixed above the search input instead of scrolling with the options.

Use `mobileOptionsMode` to override the automatic behavior:

```jsx
<HayaSelect
  mobileOptionsMode="never"
  options={options}
/>
```

`mobileOptionsMode` accepts `"auto"` (default), `"always"`, or `"never"`.

# Contributing

Contributions are very welcome! Please refer to guidelines described in the [contributing guide]( https://github.com/expo/expo#contributing).
