import { TextProps as RNTextProps } from "react-native"
import { textVariantsKeys } from "./TextVariants"

export namespace Text {
	export type VariantsKeys = keyof typeof textVariantsKeys
	// Sem o maxFontSizeMultiplier: o limite é um só, em font.maxScale
	export type Props = Omit<RNTextProps, "maxFontSizeMultiplier"> & {
		variant: VariantsKeys
	}
}
