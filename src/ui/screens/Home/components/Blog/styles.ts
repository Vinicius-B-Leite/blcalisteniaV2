import { StyleSheet } from "react-native"
import { ThemeType, spacings, radius } from "@/themes"

export const stylesTheme = (theme: ThemeType) => {
	return StyleSheet.create({
		container: {
			gap: spacings.gap[12],
		},
		cardsContainer: {
			gap: spacings.gap[8],
		},
		card: {
			flexDirection: "row",
			alignItems: "center",
			gap: spacings.gap[12],
			padding: spacings.padding[12],
			paddingHorizontal: spacings.padding[16],
			width: "100%",
			backgroundColor: theme.surface.container,
			borderRadius: radius[16],
		},
		textContainer: {
			flex: 1,
			gap: spacings.gap[4],
		},
		thumbnail: {
			width: 70,
			height: 90,
			borderRadius: radius[16],
		},
	})
}
