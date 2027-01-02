import { StyleSheet } from "react-native"
import { ThemeType, spacings } from "@/themes"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		content: {
			gap: spacings.gap[16],
			paddingBottom: spacings.padding[20],
			paddingTop: spacings.padding[8],
		},
		listContent: {
			paddingBottom: spacings.padding[20],
			paddingTop: spacings.padding[8],
		},
		listHeader: {
			paddingBottom: spacings.gap[8],
		},
		itemSeparator: {
			height: spacings.gap[8],
		},
		nextPageLoader: {
			marginTop: spacings.gap[8],
		},
		customExercisesSection: {
			gap: spacings.gap[16],
		},
		exercisesList: {
			gap: spacings.gap[8],
		},
		addButtonContainer: {
			paddingTop: spacings.padding[16],
		},
		loadingItem: {
			height: 64,
			borderRadius: 8,
		},
		emptyContainer: {
			alignItems: "center",
			paddingTop: spacings.padding[20],
		},
	})
