import { StyleSheet } from "react-native"
import { ThemeType } from "@/themes/types"
import { spacings, radius } from "@/themes"

//TODO: REVISAR TODOS OS TOKENS AQUI
export const stylesTheme = (theme: ThemeType, fontScale: number) => {
	return StyleSheet.create({
		loadingItem: {
			width: "100%",
			height: 70,
			borderRadius: radius[16],
		},
		container: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			// Com a fonte aumentada, a folga vira espaço para o nome
			gap: fontScale > 1 ? spacings.gap[12] : 41,
			padding: spacings.padding[8],
			backgroundColor: theme.surface.container,
			borderWidth: 1,
			borderColor: theme.border["default-dim"],
			borderRadius: radius[16],
		},
		content: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
			flex: 1,
		},
		image: {
			width: 90,
			height: 50,
			borderRadius: 11,
			borderWidth: 2.6,
			borderColor: theme.surface.container,
		},
		textContainer: {
			flex: 1,
			justifyContent: "center",
			gap: spacings.gap[4],
		},
		iconButton: {
			borderWidth: 1,
			borderColor: theme.border.default,
			padding: spacings.padding[8],
			justifyContent: "center",
			alignItems: "center",
			borderRadius: radius.full,
			backgroundColor: theme.surface.background,
		},
		inWorkoutText: {
			color: theme.content["text-variant"],
		},
		// Ocupa o mesmo espaço do botão que substitui
		inWorkoutIcon: {
			borderColor: "transparent",
			backgroundColor: "transparent",
		},
		actionsContainer: {
			flexDirection: "row",
			gap: spacings.gap[8],
			alignItems: "center",
		},
	})
}
