import { PropsWithChildren } from "react"
import { StyleProp, TouchableOpacityProps, ViewStyle } from "react-native"
import { Text } from "../Text/TextTypes"
import { buttonVariantsKeys } from "./ButtonVariants"

export namespace Button {
	export type VariantsKeys = keyof typeof buttonVariantsKeys
	export type Variant = {
		root: StyleProp<ViewStyle>
		content: Text.Props
	}
	export type RootProps = TouchableOpacityProps & {
		variant?: VariantsKeys
		isLoading?: boolean
	}
	export type ContentProps = PropsWithChildren<Partial<Text.Props>>
	export type ContextType = {
		variant: Variant
		isLoading?: boolean
	}
}
