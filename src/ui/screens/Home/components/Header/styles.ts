import { StyleSheet } from "react-native"
import { radius, spacings, ThemeType } from "@/themes"

// A altura das duas linhas da saudação
const AVATAR_SIZE = 52

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
		},
		avatar: {
			width: AVATAR_SIZE,
			height: AVATAR_SIZE,
			alignItems: "center",
			justifyContent: "center",
			borderRadius: radius.full,
			backgroundColor: theme.surface.brand,
		},
		initials: {
			color: theme.content["text-on-brand"],
		},
		greeting: {
			flex: 1,
			gap: spacings.gap[4],
		},
	})
