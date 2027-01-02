import { StyleSheet } from "react-native"
import { ThemeType } from "@/themes/types"
import { radius, spacings } from "@/themes/tokens"

export const createStyles = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			gap: spacings.gap[8],
		},
		label: {
			color: theme.content["text-default"],
		},
		itemSeparator: {
			width: spacings.gap[4],
		},
		// Sem flex: a FlashList mede a altura por um item, e com flex ele encolhe até o padding
		dayButton: {
			paddingVertical: spacings.padding[4],
			paddingHorizontal: spacings.padding[20],
			borderRadius: radius[8],
			backgroundColor: theme.surface.background,
		},
		dayButtonSelected: {
			backgroundColor: theme.surface["brand-opacity-20"],
		},
		dayText: {
			color: theme.content["text-variant"],
			textAlign: "center",
		},
		dayTextSelected: {
			color: theme.content["text-brand"],
		},
	})
