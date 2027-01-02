import { StyleSheet } from "react-native"
import { radius, spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType, fontScale: number) =>
	StyleSheet.create({
		card: {
			padding: spacings.padding[8],
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius[16],
			backgroundColor: theme.surface.container,
		},
		toggle: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
		},
		image: {
			width: 88,
			height: 56,
			borderRadius: radius[8],
		},
		info: {
			flex: 1,
			gap: spacings.gap[4],
		},
		icon: {
			padding: spacings.padding[8],
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius.full,
			backgroundColor: theme.surface.background,
		},

		collapse: {
			overflow: "hidden",
		},
		exercises: {
			gap: spacings.gap[8],
			paddingTop: spacings.padding[12],
			paddingHorizontal: spacings.padding[4],
			paddingBottom: spacings.padding[4],
		},
		// Dentro do fluxo, a lista encolhe junto com a animação de recolher, e a medida menor
		// ficaria valendo ao abrir de novo
		measuredExercises: {
			position: "absolute",
			left: 0,
			right: 0,
		},
		exercise: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[8],
		},
		dot: {
			width: 6,
			height: 6,
			borderRadius: radius.full,
		},
		done: {
			backgroundColor: theme.accent.success,
		},
		notDone: {
			backgroundColor: theme.accent.error,
		},
		exerciseName: {
			flex: 1,
		},
		// Com muitas séries, quebra a linha em vez de tirar o nome da tela
		exerciseReps: {
			maxWidth: fontScale > 1 ? "50%" : "60%",
			textAlign: "right",
			color: theme.content["text-variant"],
		},
	})
