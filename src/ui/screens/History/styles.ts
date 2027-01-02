import { StyleSheet } from "react-native"
import { EdgeInsets } from "react-native-safe-area-context"
import { getTabBarSpace } from "@/components/molecules"
import { radius, spacings } from "@/themes"

// A altura de um card com três exercícios, para nada pular quando os dados chegam
const SKELETON_HEIGHT = 168

export const stylesTheme = (insets: EdgeInsets) =>
	StyleSheet.create({
		// O conteúdo passa por baixo da tab bar: quem dá o respiro final é ele
		screen: {
			paddingBottom: 0,
		},
		// Ocupa a largura toda da tela, compensando a margem lateral do Screen
		scroll: {
			marginHorizontal: -spacings.padding[20],
		},
		scrollContent: {
			gap: spacings.gap[16],
			paddingHorizontal: spacings.padding[20],
			paddingBottom: getTabBarSpace(insets) + spacings.padding[24],
		},
		skeleton: {
			height: SKELETON_HEIGHT,
			borderRadius: radius[16],
		},
	})
