import { StyleSheet } from "react-native"
import { radius, ThemeType } from "@/themes"
import { BAR, BAR_OFFSET, HEAD_SIZE, LIMB_THICKNESS, TORSO } from "./constants"

export const stylesTheme = (theme: ThemeType) =>
	StyleSheet.create({
		container: {
			...StyleSheet.absoluteFillObject,
			backgroundColor: theme.surface.background,
		},
		layer: StyleSheet.absoluteFillObject,
		logo: {
			...StyleSheet.absoluteFillObject,
			alignItems: "center",
			justifyContent: "center",
		},
		// Um ponto no meio da barra: a pessoa e a barra são posicionadas a partir dele
		origin: {
			position: "absolute",
			top: "50%",
			left: "50%",
			marginTop: BAR_OFFSET,
		},
		bar: {
			position: "absolute",
			left: -BAR.width / 2,
			width: BAR.width,
			height: BAR.height,
			borderRadius: radius.full,
			backgroundColor: theme.surface["always-white"],
		},
		// O iOS ignora o transform de uma view sem tamanho: o corpo e os braços precisam de largura
		body: {
			position: "absolute",
			left: -TORSO.width / 2,
			width: TORSO.width,
		},
		head: {
			position: "absolute",
			top: -60,
			left: (TORSO.width - HEAD_SIZE) / 2,
			width: HEAD_SIZE,
			height: HEAD_SIZE,
			borderRadius: radius.full,
			backgroundColor: theme.surface.brand,
		},
		torso: {
			position: "absolute",
			top: -10,
		},
		arm: {
			position: "absolute",
			left: -BAR.width / 2,
			width: BAR.width,
		},
		mirrored: {
			transform: [{ scaleX: -1 }],
		},
		limb: {
			position: "absolute",
			left: BAR.width / 2,
			height: LIMB_THICKNESS,
			borderRadius: radius.full,
			backgroundColor: theme.surface.brand,
		},
	})
