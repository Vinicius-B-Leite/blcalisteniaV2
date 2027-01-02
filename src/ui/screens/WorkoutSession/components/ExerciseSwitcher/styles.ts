import { StyleSheet } from "react-native"
import { ThemeType, radius, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType, fontScale: number) => {
	// Com a fonte aumentada, a folga dos botões vira espaço para os textos
	const isFontEnlarged = fontScale > 1

	return StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			marginTop: spacings.margin[12],
			padding: spacings.padding[4],
			borderWidth: 1,
			borderColor: theme.border["default-dim"],
			borderRadius: radius.full,
			backgroundColor: theme.surface.container,
		},
		// Em telas estreitas, os textos encolhem antes de empurrar o botão para fora
		buttonRoot: {
			flexShrink: 1,
		},
		buttonText: {
			flexShrink: 1,
		},
		button: {
			flexDirection: "row",
			alignItems: "center",
			gap: isFontEnlarged ? spacings.gap[4] : spacings.gap[8],
			height: 48,
			paddingHorizontal: isFontEnlarged
				? spacings.padding[8]
				: spacings.padding[16],
		},
		buttonDisabled: {
			opacity: 0.3,
		},
		nextIcon: {
			transform: [{ rotate: "180deg" }],
		},
		position: {
			color: theme.content["text-variant"],
		},
	})
}
