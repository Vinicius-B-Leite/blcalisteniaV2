import { StyleSheet } from "react-native"
import { ThemeType, radius, spacings } from "@/themes"

const OPTION_MIN_HEIGHT = 56

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		person: {
			alignItems: "center",
			gap: spacings.gap[16],
			paddingVertical: spacings.padding[24],
		},
		nameWrapper: {
			alignItems: "center",
			gap: spacings.gap[12],
		},
		name: {
			textAlign: "center",
		},
		editButton: {
			paddingVertical: spacings.padding[8],
			paddingHorizontal: spacings.padding[24],
			borderRadius: radius.full,
			backgroundColor: theme.surface.container2,
		},
		options: {
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius[8],
			backgroundColor: theme.surface.container,
		},
		option: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[8],
			minHeight: OPTION_MIN_HEIGHT,
			paddingVertical: spacings.padding[8],
			paddingHorizontal: spacings.padding[16],
		},
		optionLabel: {
			flex: 1,
		},
		logoutLabel: {
			color: theme.content["text-error"],
		},
	})
