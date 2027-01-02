import { StyleSheet } from "react-native"
import { radius, spacings } from "@/themes"

export const stylesTheme = () => {
	return StyleSheet.create({
		timerRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: spacings.margin[16],
		},
		textSkeleton: {
			borderRadius: radius[8],
		},
		exerciseSkeleton: {
			borderRadius: radius[16],
			marginBottom: spacings.margin[16],
		},
		sets: {
			flex: 1,
			gap: spacings.gap[8],
		},
		setSkeleton: {
			borderRadius: radius[16],
		},
	})
}
