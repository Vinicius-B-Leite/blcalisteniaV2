import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		form: {
			flex: 1,
			paddingTop: spacings.padding[16],
		},
		footer: {
			gap: spacings.gap[12],
			paddingTop: spacings.padding[16],
		},
		error: {
			textAlign: "center",
			color: theme.content["text-error"],
		},
	})
