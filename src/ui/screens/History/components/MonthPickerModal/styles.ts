import { StyleSheet } from "react-native"
import { radius, spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		content: {
			gap: spacings.gap[16],
		},
		year: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
		},
		yearButton: {
			padding: spacings.padding[8],
		},
		// A seta do app aponta para a esquerda
		nextYearIcon: {
			transform: [{ rotate: "180deg" }],
		},

		months: {
			flexDirection: "row",
			flexWrap: "wrap",
			gap: spacings.gap[8],
		},
		// Três por linha: a base não deixa caber o quarto, e o que sobra é dividido
		month: {
			flexBasis: "30%",
			flexGrow: 1,
			alignItems: "center",
			paddingVertical: spacings.padding[12],
			borderRadius: radius[8],
			backgroundColor: theme.surface.background,
		},
		disabledMonth: {
			backgroundColor: "transparent",
		},
		disabledMonthText: {
			color: theme.content["text-variant"],
		},
		selectedMonth: {
			backgroundColor: theme.surface["brand-opacity-20"],
		},
		selectedMonthText: {
			color: theme.content["text-brand"],
		},
	})
