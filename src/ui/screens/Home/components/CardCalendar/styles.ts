import { StyleSheet } from "react-native"
import { ThemeType, spacings, radius } from "@/themes"

// A altura do card pronto, para nada pular quando os dados chegam
const CARD_HEIGHT = 266

export const styleTheme = (theme: ThemeType) =>
	StyleSheet.create({
		skeleton: {
			height: CARD_HEIGHT,
			borderRadius: radius[16],
		},
		container: {
			gap: spacings.gap[12],
			padding: spacings.padding[12],
			borderRadius: radius[16],
			backgroundColor: theme.surface["brand-opacity-10"],
		},
		weekDaysContainer: {
			gap: spacings.gap[4],
			marginTop: spacings.margin[12],
		},
		weekDayItemContainer: {
			alignItems: "center",
			gap: spacings.gap[16],
			backgroundColor: theme.surface["background"],
			paddingVertical: spacings.padding[8],
			paddingHorizontal: spacings.padding[8],
			borderRadius: radius[24],
		},
		weekDayItemContainerActive: {
			backgroundColor: theme.surface["brand"],
		},
		weekDayItemNumber: {
			borderRadius: radius.full,
			borderColor: theme.border.default,
			paddingVertical: spacings.padding[4],
			paddingHorizontal: spacings.padding[12],
			borderWidth: 1,
			borderStyle: "solid",
			backgroundColor: theme.surface.container,
		},
		optionsContainer: {
			flexDirection: "row",
			gap: spacings.gap[12],
		},
		optionItemContainer: {
			flex: 1,
			paddingVertical: spacings.padding[12],
			paddingHorizontal: spacings.padding[4],
			gap: spacings.gap[8],
			backgroundColor: theme.surface.background,
			borderRadius: radius[16],
			alignItems: "center",
		},
		optionItemLabel: {
			textAlign: "center",
		},
		optionItemIconContainer: {
			borderRadius: radius.full,
			borderColor: theme.border.default,
			paddingVertical: spacings.padding[12],
			paddingHorizontal: spacings.padding[12],
			borderWidth: 1,
			borderStyle: "solid",
			backgroundColor: theme.surface.container,
		},
	})
