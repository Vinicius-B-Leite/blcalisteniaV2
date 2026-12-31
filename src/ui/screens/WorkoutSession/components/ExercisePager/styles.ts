import { StyleSheet } from "react-native"
import { ThemeType, radius, spacings } from "@/themes"
import { setRowColumns } from "../SetRow"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		// Ocupa a largura toda da tela, compensando a margem lateral do Screen
		pager: {
			flex: 1,
			marginHorizontal: -spacings.padding[20],
		},
		page: {
			paddingHorizontal: spacings.padding[20],
		},

		exerciseCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
			padding: spacings.padding[16],
			marginBottom: spacings.margin[16],
			borderWidth: 1,
			borderColor: theme.border["default-dim"],
			borderRadius: radius[16],
			backgroundColor: theme.surface.container,
		},
		exerciseCardCompact: {
			paddingVertical: spacings.padding[8],
			marginBottom: spacings.margin[8],
		},
		exerciseInfo: {
			flex: 1,
			gap: spacings.gap[8],
		},
		exerciseInfoCompact: {
			gap: 0,
		},
		muscleGroup: {
			color: theme.content["text-variant"],
		},
		editButton: {
			width: 48,
			height: 48,
			justifyContent: "center",
			alignItems: "center",
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius.full,
			backgroundColor: theme.surface.background,
		},

		labels: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
			paddingHorizontal: spacings.padding[12],
			marginBottom: spacings.margin[8],
		},
		labelsCompact: {
			marginBottom: spacings.margin[4],
		},
		label: {
			color: theme.content["text-variant"],
			textAlign: "center",
		},
		// Mais largo que a coluna, sem deslocar as outras: "Série" não cabe com fonte maior
		numberLabel: {
			width: setRowColumns.number + spacings.margin[8] * 2,
			marginHorizontal: -spacings.margin[8],
		},
		goalLabel: {
			flex: 1,
			textAlign: "left",
		},
		// O toque vale na coluna inteira e passa do texto, sem aumentar o cabeçalho
		inputLabelButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: spacings.gap[4],
			width: setRowColumns.input,
			paddingTop: spacings.padding[16],
			paddingBottom: spacings.padding[8],
			marginTop: -spacings.margin[16],
			marginBottom: -spacings.margin[8],
		},
		checkLabel: {
			width: setRowColumns.check,
		},

		sets: {
			flex: 1,
		},
		setsContent: {
			gap: spacings.gap[8],
		},
	})
}
