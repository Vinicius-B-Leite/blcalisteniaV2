import { StyleSheet } from "react-native"
import { ThemeType, spacings, radius } from "@/themes"

export const stylesTheme = (theme: ThemeType, fontScale: number) => {
	// Com a fonte aumentada, a folga e parte da foto viram espaço para o nome: senão, ele
	// quebraria no meio da palavra
	const isFontEnlarged = fontScale > 1

	return StyleSheet.create({
		container: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			gap: isFontEnlarged ? spacings.gap[12] : spacings.gap[32],
			padding: spacings.padding[8],
			backgroundColor: theme.surface.container,
			borderWidth: 1,
			borderColor: theme.border["default-dim"],
			borderRadius: radius[16],
		},
		contentContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
			flex: 1,
		},
		image: {
			width: isFontEnlarged ? "25%" : "40%",
			// Assuming a fixed height for the image, you can adjust this as needed
			height: 60,
			borderRadius: radius[8],
		},
		infoContainer: {
			flex: 1,
			justifyContent: "center",
			gap: spacings.gap[4],
		},
		title: {
			color: theme.content["always-white"],
		},
		subtitle: {
			color: theme.content["always-white"],
		},
		actionsContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[8],
		},
		iconButton: {
			padding: spacings.padding[8],
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: theme.surface.container2,
			borderRadius: radius.full,
			borderWidth: 1,
			borderColor: theme.border["default-dim"],
		},
	})
}
