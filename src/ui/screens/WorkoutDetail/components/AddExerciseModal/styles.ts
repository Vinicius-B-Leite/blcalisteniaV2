import { radius, spacings } from "@/themes/tokens"
import { ThemeType } from "@/themes/types"
import { StyleSheet } from "react-native"

export const createStyles = (theme: ThemeType) =>
	StyleSheet.create({
		content: {
			gap: spacings.gap[16],
		},
		formSection: {
			gap: spacings.gap[16],
		},
		searchButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingVertical: spacings.padding[8],
			paddingHorizontal: spacings.padding[12],
			borderRadius: radius[8],
			borderWidth: 1,
			backgroundColor: theme.surface.background,
			borderColor: theme.border["default-dim"],
		},
		searchButtonText: {
			color: theme.content["text-variant"],
		},
		numberInputsRow: {
			flexDirection: "row",
			flexWrap: "wrap",
			gap: spacings.gap[8],
		},
		numberInputContainer: {
			flex: 1,
			gap: spacings.gap[8],
			padding: spacings.padding[12],
			borderRadius: radius[16],
			borderWidth: 1,
			backgroundColor: theme.surface.background,
			borderColor: theme.border["default-dim"],
		},
		// Uma linha só para ele: "00:00" não cabe em um terço da largura
		restInputContainer: {
			flexBasis: "100%",
		},
		numberInputLabel: {
			color: theme.content["text-default"],
			textAlign: "center",
		},
		numberInputField: {
			textAlign: "center",
		},
		restError: {
			textAlign: "center",
		},
		bottomSection: {
			gap: spacings.gap[16],
		},
		error: {
			textAlign: "center",
			color: theme.content["text-error"],
		},
		buttonsWrapper: {
			gap: spacings.gap[8],
		},
	})
