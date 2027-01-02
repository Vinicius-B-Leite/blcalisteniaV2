import { StyleSheet } from "react-native"
import { spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			alignItems: "center",
			gap: spacings.gap[4],
		},
		message: {
			textAlign: "center",
		},
		tryAgainButton: {
			padding: spacings.padding[8],
		},
		tryAgainText: {
			color: theme.content["text-brand"],
		},
	})
