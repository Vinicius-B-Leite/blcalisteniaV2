import { StyleSheet } from "react-native"
import { EdgeInsets } from "react-native-safe-area-context"
import { radius, spacings, ThemeType } from "@/themes"

export const stylesTheme = (theme: ThemeType, insets: EdgeInsets) =>
	StyleSheet.create({
		// O texto rola até a borda de baixo: quem dá o respiro final é o conteúdo
		articleScreen: {
			paddingBottom: 0,
		},
		scrollContent: {
			gap: spacings.gap[16],
			paddingBottom: insets.bottom + spacings.padding[20],
		},
		image: {
			width: "100%",
			height: undefined,
			aspectRatio: 16 / 9,
			borderRadius: radius[16],
		},
	})
