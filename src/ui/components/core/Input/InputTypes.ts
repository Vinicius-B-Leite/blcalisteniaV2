import { PropsWithChildren, RefAttributes, RefObject } from "react"
import {
	StyleProp,
	TextInput,
	TextInputProps,
	TextStyle,
	ViewProps,
	ViewStyle,
} from "react-native"
import { Control, FieldValues, Path } from "react-hook-form"
import { Text } from "../Text/TextTypes"
import { INPUT_MASKS } from "./InputMasks"
import { inputVariantsKeys } from "./InputVariants"

export namespace Input {
	export type VariantsKeys = keyof typeof inputVariantsKeys

	export type Variant = {
		container: StyleProp<ViewStyle>
		label?: {
			variant: "body-large-bold"
			style?: StyleProp<TextStyle>
		}
		field: {
			container: StyleProp<ViewStyle>
			input: StyleProp<TextStyle>
		}
	}

	export type RootProps<T extends FieldValues = any> = PropsWithChildren<
		ViewProps & {
			variant?: VariantsKeys
			control?: Control<T>
			name: Path<T>
			disabled?: boolean // o toque não leva o foco para o campo
		}
	>

	export type LabelProps = PropsWithChildren<Partial<Text.Props>>

	export type FieldWrapperProps = PropsWithChildren<ViewProps>

	export type Mask = (typeof INPUT_MASKS)[keyof typeof INPUT_MASKS]

	export type MaskRule = {
		format: (text: string) => string // a cada letra ou número digitado
		normalize: (text: string) => string // ao sair do campo
	}

	// Sem o maxFontSizeMultiplier: o limite é um só, em font.maxScale
	export type BaseProps = Omit<TextInputProps, "maxFontSizeMultiplier"> &
		RefAttributes<TextInput>

	export type FieldProps = Omit<TextInputProps, "maxFontSizeMultiplier"> & {
		mask?: Mask
	}

	export type ErrorProps = PropsWithChildren<Partial<Text.Props>>

	export type ContextType<T extends FieldValues = any> = {
		variant: Variant
		inputRef: RefObject<TextInput | null>
		control?: Control<T>
		name: Path<T>
	}
}
