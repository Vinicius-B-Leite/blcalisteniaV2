import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			minHeight: 48,
			marginTop: spacings.margin[8],
			marginHorizontal: -spacings.padding[20],
			paddingLeft: spacings.padding[20],
			paddingRight: spacings.padding[8],
			borderTopWidth: 1,
			borderColor: theme.border.default,
			backgroundColor: theme.surface.container,
		},
		button: {
			minHeight: 48,
			paddingHorizontal: spacings.padding[16],
		},
		brandText: {
			color: theme.content["text-brand"],
		},
	})
}
