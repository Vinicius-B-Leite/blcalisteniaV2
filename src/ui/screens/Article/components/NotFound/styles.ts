import { StyleSheet } from "react-native"
import { radius, spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			flex: 1,
			justifyContent: "center",
			gap: spacings.gap[24],
		},
		image: {
			width: "100%",
			height: undefined,
			aspectRatio: 16 / 9,
			borderRadius: radius[16],
		},
		textContainer: {
			gap: spacings.gap[8],
		},
		text: {
			textAlign: "center",
		},
	})
