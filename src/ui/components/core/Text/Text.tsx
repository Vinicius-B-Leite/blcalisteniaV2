import React, { createContext, useContext } from "react"
import { Text as RNText } from "react-native"
import { font, useAppTheme } from "@/themes"
import { Text as TextTypes } from "./TextTypes"
import { textVariants } from "./TextVariants"

// O limite do texto em volta. Um trecho dentro de outro texto, como o negrito, segue o de
// fora: com o padrão, ele ficaria menor que o resto da frase
const OuterMaxFontScaleContext = createContext<number | undefined>(undefined)

export const Text = ({
	children,
	variant,
	style,
	maxFontSizeMultiplier,
	...rest
}: TextTypes.Props) => {
	const { theme } = useAppTheme()
	const outerMaxFontScale = useContext(OuterMaxFontScaleContext)
	const maxFontScale =
		maxFontSizeMultiplier ?? outerMaxFontScale ?? font.maxScale.default

	const variants = textVariants(theme)

	return (
		<OuterMaxFontScaleContext.Provider value={maxFontScale}>
			<RNText
				style={[
					{
						color: theme.content["text-default"],
						...(variant ? variants[variant] : {}),
					},
					style,
				]}
				{...rest}
				maxFontSizeMultiplier={maxFontScale}>
				{children}
			</RNText>
		</OuterMaxFontScaleContext.Provider>
	)
}
