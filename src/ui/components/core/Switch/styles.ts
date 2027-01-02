import { StyleSheet } from "react-native"
import { ThemeType, radius } from "@/themes"

const TRACK_WIDTH = 36
const THUMB_SIZE = 16
const THUMB_MARGIN = 2

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		track: {
			flexDirection: "row",
			width: TRACK_WIDTH,
			padding: THUMB_MARGIN,
			borderRadius: radius.full,
			backgroundColor: theme.action["disabled-background"],
		},
		trackOn: {
			justifyContent: "flex-end",
			backgroundColor: theme.action["brand-background"],
		},
		trackDisabled: {
			opacity: 0.5,
		},
		thumb: {
			width: THUMB_SIZE,
			height: THUMB_SIZE,
			borderRadius: radius.full,
			backgroundColor: theme.content["always-white"],
		},
	})
