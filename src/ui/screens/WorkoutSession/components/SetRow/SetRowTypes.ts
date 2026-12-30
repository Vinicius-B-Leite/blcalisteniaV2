import { PropsWithChildren, RefAttributes } from "react"
import {
	StyleProp,
	TextInput,
	TextInputProps,
	TextStyle,
	ViewProps,
	ViewStyle,
} from "react-native"
import { Text } from "@/components/core/Text/TextTypes"
import { Pressable } from "@/components/core/Pressable/PressableTypes"
import { setRowVariantsKeys } from "./SetRowVariants"

export namespace SetRow {
	export type VariantsKeys = keyof typeof setRowVariantsKeys

	export type Variant = {
		container: StyleProp<ViewStyle>
		number: StyleProp<ViewStyle>
		numberText: Text.Props
		textContainer: StyleProp<ViewStyle>
		title: Text.Props
		subtitle: Text.Props
		input: StyleProp<TextStyle>
		inputFocused: StyleProp<TextStyle>
		inputEmpty: StyleProp<TextStyle>
		checkButton: StyleProp<ViewStyle>
	}

	export type RootProps = PropsWithChildren<
		ViewProps & {
			variant?: VariantsKeys
		}
	>

	export type NumberProps = PropsWithChildren

	export type TextContainerProps = PropsWithChildren

	export type TitleProps = PropsWithChildren<Partial<Text.Props>>

	export type SubtitleProps = PropsWithChildren<Partial<Text.Props>>

	export type InputProps = TextInputProps & RefAttributes<TextInput>

	export type CheckButtonProps = Omit<Pressable.RootProps, "children" | "style">

	export type ContextType = {
		variant: Variant
		isDone: boolean
	}
}
