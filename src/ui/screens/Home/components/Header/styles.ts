import { StyleSheet } from "react-native"
import { ThemeType, spacings, radius } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		row: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			gap: spacings.padding[8],
		},
		textContainer: {
			flex: 1,
			flexDirection: "column",
			gap: spacings.padding[4],
		},
		bellButton: {
			padding: spacings.padding[12],
			borderRadius: radius["full"],
			borderColor: theme.border.default,
			borderWidth: 1,
			borderStyle: "solid",
		},
		bellButtonPressed: {
			opacity: 0.7,
		},
	})
