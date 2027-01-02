import { StyleSheet } from "react-native"
import { ThemeType, radius, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType, bottomInset: number) => {
	return StyleSheet.create({
		container: {
			alignItems: "center",
			gap: spacings.gap[4],
			marginTop: spacings.margin[12],
			marginHorizontal: -spacings.padding[20],
			marginBottom: -bottomInset,
			paddingTop: spacings.padding[16],
			paddingHorizontal: spacings.padding[20],
			paddingBottom: bottomInset + spacings.padding[4],
			borderTopWidth: 1,
			borderColor: theme.border.default,
			borderTopLeftRadius: radius[16],
			borderTopRightRadius: radius[16],
			backgroundColor: theme.surface.container,
		},
		containerCompact: {
			gap: 0,
			paddingTop: spacings.padding[8],
		},
		label: {
			color: theme.content["text-variant"],
		},
		time: {
			color: theme.content["text-brand"],
			fontVariant: ["tabular-nums"],
		},
		actions: {
			flexDirection: "row",
			alignItems: "center",
			alignSelf: "stretch",
			gap: spacings.gap[12],
			marginTop: spacings.margin[8],
		},
		actionsCompact: {
			marginTop: spacings.margin[4],
		},
		addButton: {
			width: 48,
			height: 48,
			justifyContent: "center",
			alignItems: "center",
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius.full,
			backgroundColor: theme.surface.background,
		},
		skipButton: {
			flex: 1,
			minHeight: 48,
			borderWidth: 1,
			borderColor: theme.border.default,
			backgroundColor: theme.surface.background,
		},
	})
}
