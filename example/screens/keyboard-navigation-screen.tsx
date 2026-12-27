import React from "react"
import {View} from "react-native"

import {Group, HayaSelect, TestScrollView} from "./shared"

const keyboardOptions = [
  {key: "keyboard-group", text: "Keyboard Group", type: "group"},
  {value: "one", text: "One"},
  {value: "two", text: "Two", disabled: true},
  {value: "three", text: "Three"},
  {value: "four", text: "Four"}
]

export default function KeyboardNavigationScreen() {
  return (
    <TestScrollView>
      <Group name="Select">
        <View testID="hayaSelectKeyboardRoot">
          <HayaSelect
            options={keyboardOptions}
            placeholder="Pick one"
          />
        </View>
      </Group>
    </TestScrollView>
  )
}