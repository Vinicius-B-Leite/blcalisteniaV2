import { StyleSheet } from "react-native"
import { spacings, ThemeType } from "@/themes"
import { resolveFontWeight } from "@/themes/utils/resolveFontWeight"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		root: {
			gap: spacings.gap[16],
		},
		subtitle: {
			marginTop: spacings.margin[16],
		},
		strong: {
			fontFamily: resolveFontWeight("700"),
		},
		list: {
			gap: spacings.gap[8],
		},
		listItem: {
			flexDirection: "row",
		},
		listItemMarker: {
			minWidth: spacings.padding[24],
			color: theme.content["text-brand"],
			fontFamily: resolveFontWeight("700"),
		},
		listItemContent: {
			flex: 1,
		},
	})
