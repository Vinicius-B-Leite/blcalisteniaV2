import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			gap: spacings.gap[12],
			marginBottom: spacings.margin[12],
		},
		label: {
			flexShrink: 1,
			textAlign: "left",
		},
		value: {
			textAlign: "right",
			color: theme.content["text-brand"],
		},
	})
}
