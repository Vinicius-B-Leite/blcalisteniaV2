import { StyleSheet } from "react-native"
import { spacings } from "@/themes"

export const GO_BACK_SIZE = 24

export const styles = StyleSheet.create({
	root: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: spacings.padding[16],
	},
	// Entre os botões, e não por cima deles: o título longo quebra a linha no que sobra. A
	// margem negativa usa a folga do header, que só cresce quando o título não cabe nela
	horizontalCenterTitle: {
		flex: 1,
		marginVertical: -spacings.margin[12],
		marginHorizontal: spacings.margin[4],
		textAlign: "center",
	},
	emptySide: {
		width: GO_BACK_SIZE,
	},
})
