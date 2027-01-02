import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		// A lista acaba logo acima da tab bar: sem isso, o botão do fim encosta nela
		listContent: {
			paddingBottom: spacings.padding[24],
		},
		addButton: {
			alignSelf: "center",
			marginTop: spacings.margin[24],
		},
		addButtonText: {
			color: theme.content["text-brand"],
		},
		searchEmptyContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
		},
		searchEmptyText: {
			textAlign: "center",
		},
	})
}
