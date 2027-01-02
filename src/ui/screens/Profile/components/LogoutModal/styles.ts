import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		content: {
			gap: spacings.gap[16],
		},
		message: {
			textAlign: "center",
		},
		error: {
			textAlign: "center",
			color: theme.content["text-error"],
		},
		buttonsContainer: {
			gap: spacings.gap[12],
		},
	})
