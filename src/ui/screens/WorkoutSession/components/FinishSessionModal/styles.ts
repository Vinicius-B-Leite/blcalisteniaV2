import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		content: {
			gap: spacings.gap[16],
		},
		message: {
			textAlign: "center",
			color: theme.content["text-default"],
		},
		error: {
			textAlign: "center",
			color: theme.content["text-error"],
		},
		buttonsContainer: {
			gap: spacings.gap[12],
		},
		buttonText: {
			textAlign: "center",
		},
	})
}
