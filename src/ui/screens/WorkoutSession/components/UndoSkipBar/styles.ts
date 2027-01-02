import { StyleSheet } from "react-native"
import { ThemeType, radius, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			marginTop: spacings.margin[8],
			padding: spacings.padding[4],
			paddingLeft: spacings.padding[16],
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius[12],
			backgroundColor: theme.surface.container,
		},
		button: {
			minHeight: 48,
			paddingHorizontal: spacings.padding[16],
		},
		buttonText: {
			color: theme.content["text-brand"],
		},
	})
}
