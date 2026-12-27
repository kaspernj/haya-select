// @ts-check

import PropTypes from "prop-types"
import {Pressable} from "react-native"
import React, {memo, useMemo} from "react"
import {shapeComponent, ShapeComponent} from "set-state-compare/build/shape-component.js"

const PressableComponent = /** @type {any} */ (Pressable)

/**
 * @typedef {object} OptionProps
 * @property {Array<string|number>} [currentOptionValues]
 * @property {boolean} disabled
 * @property {boolean} [highlighted] Whether the keyboard highlight sits on this option.
 * @property {string} [icon]
 * @property {(event: import("react").SyntheticEvent, option: Record<string, any>) => void} onOptionClicked
 * @property {Record<string, any>} option
 * @property {"above"|"below"|"sheet"|undefined} [optionsPlacement]
 * @property {(option: Record<string, any>, mode: string) => import("react").ReactNode} presentOption
 * @property {string} [selectedBackgroundColor]
 * @property {string} [selectedHoverBackgroundColor]
 */

/** @typedef {{hover: boolean}} OptionState */

/** @augments {ShapeComponent<OptionProps, OptionState>} */
class Option extends ShapeComponent {
  static defaultProps = {
    disabled: false,
    highlighted: false
  }

  static propTypes = {
    currentOptionValues: PropTypes.array,
    disabled: PropTypes.bool.isRequired,
    highlighted: PropTypes.bool.isRequired,
    icon: PropTypes.string,
    onOptionClicked: PropTypes.func.isRequired,
    option: PropTypes.object.isRequired,
    optionsPlacement: PropTypes.oneOf(["above", "below", "sheet"]),
    presentOption: PropTypes.func.isRequired,
    selectedBackgroundColor: PropTypes.string,
    selectedHoverBackgroundColor: PropTypes.string
  }

  /** @type {OptionState} */
  state = {
    hover: false
  }

  render() {
    const {currentOptionValues, highlighted, option} = this.p
    const {hover} = this.s
    const disabled = Boolean(option.disabled)
    const mobileSheet = this.p.optionsPlacement == "sheet"
    const selected = Boolean(currentOptionValues?.find((currentOptionValue) => currentOptionValue == option.value))

    const style = useMemo(() => {
      const selectedBackgroundColor = this.props.selectedBackgroundColor || "#cfe1ff"
      const selectedHoverBackgroundColor = this.props.selectedHoverBackgroundColor || "#9bbcfb"
      const style = {
        paddingTop: mobileSheet ? 14 : 4,
        paddingRight: mobileSheet ? 16 : 8,
        paddingBottom: mobileSheet ? 14 : 4,
        paddingLeft: mobileSheet ? 16 : 8,
        minHeight: mobileSheet ? 48 : undefined,
        color: "#000"
      }

      if (disabled) {
        style.cursor = "default"
        style.opacity = 0.6
      } else {
        style.cursor = "pointer"
      }

      if (selected) {
        style.backgroundColor = selectedBackgroundColor
      }

      if (hover || highlighted) {
        style.backgroundColor = selected ? selectedHoverBackgroundColor : "steelblue"
      }

      return style
    }, [disabled, highlighted, hover, mobileSheet, selected, this.props.selectedBackgroundColor, this.props.selectedHoverBackgroundColor])

    return (
      <PressableComponent
        dataSet={this.cache("pressableDataSet", {
          disabled,
          highlighted,
          selected,
          value: this.props.option.value
        }, [disabled, highlighted, selected, this.props.option.value])}
        onPress={this.tt.onPress}
        onPointerOver={this.tt.onPointerOver}
        onPointerOut={this.tt.onPointerOut}
        style={style}
        testID="haya-select/option"
      >
        {this.p.presentOption(option, "option")}
      </PressableComponent>
    )
  }

  onPointerOver = () => {
    this.s.hover = true
  }

  onPointerOut = () => {
    this.s.hover = false
  }

  onPress = (e) => this.p.onOptionClicked(e, this.props.option)
}

const OptionShapeComponent = shapeComponent(Option)

export default memo(OptionShapeComponent)
