import { StyleSheet } from "react-native"
import { spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			gap: spacings.gap[12],
		},
		message: {
			textAlign: "center",
		},
		chooseWorkoutButton: {
			alignSelf: "center",
			padding: spacings.padding[8],
		},
		chooseWorkoutText: {
			color: theme.content["text-brand"],
		},
	})
