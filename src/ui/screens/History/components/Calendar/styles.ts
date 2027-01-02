import { StyleSheet } from "react-native"
import { radius, spacings, ThemeType } from "@/themes"

const DAY_BORDER = 1
const DAY_NUMBER_SIZE = 32
const DOT_SIZE = 6

// Fixa, para o calendário saber a altura de cada mês antes de desenhar
export const WEEK_HEIGHT =
	DAY_BORDER +
	spacings.padding[6] +
	DAY_NUMBER_SIZE +
	spacings.gap[4] +
	DOT_SIZE +
	spacings.padding[8]

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		monthName: {
			flexDirection: "row",
			alignItems: "center",
			alignSelf: "center",
			gap: spacings.gap[4],
			paddingVertical: spacings.padding[8],
			paddingHorizontal: spacings.padding[12],
		},
		// A seta do app aponta para a esquerda: girada, aponta para baixo
		monthNameIcon: {
			transform: [{ rotate: "-90deg" }],
		},

		// Ocupa a largura toda da tela, para o mês não ser cortado na margem ao deslizar
		pager: {
			flexGrow: 0,
			marginHorizontal: -spacings.padding[20],
		},
		month: {
			paddingHorizontal: spacings.padding[20],
		},
		week: {
			flexDirection: "row",
		},
		weekDay: {
			flex: 1,
			paddingVertical: spacings.padding[4],
			textAlign: "center",
			color: theme.content["text-variant"],
		},

		day: {
			flex: 1,
			alignItems: "center",
			gap: spacings.gap[4],
			height: WEEK_HEIGHT,
			paddingTop: spacings.padding[6],
			borderTopWidth: DAY_BORDER,
			borderTopColor: theme.border.default,
		},
		firstWeekDay: {
			borderTopColor: "transparent",
		},
		emptyDay: {
			flex: 1,
		},
		dayNumber: {
			justifyContent: "center",
			alignItems: "center",
			width: DAY_NUMBER_SIZE,
			height: DAY_NUMBER_SIZE,
			borderWidth: 1,
			borderColor: "transparent",
			borderRadius: radius.full,
		},
		selectedDayNumber: {
			borderColor: theme.surface.brand,
		},
		todayNumber: {
			backgroundColor: theme.surface.brand,
		},
		todayText: {
			color: theme.content["always-white"],
		},
		disabledDayText: {
			color: theme.content["text-variant"],
		},

		dot: {
			width: DOT_SIZE,
			height: DOT_SIZE,
			borderRadius: radius.full,
		},
		complete: {
			backgroundColor: theme.accent.success,
		},
		incomplete: {
			backgroundColor: theme.accent.caution,
		},
		missed: {
			backgroundColor: theme.accent.error,
		},
	})
