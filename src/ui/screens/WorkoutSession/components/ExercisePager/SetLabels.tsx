import { View } from "react-native"
import { Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { MAX_FONT_SCALE } from "../../constants"

type SetLabelsProps = {
	isCompact: boolean
}

export const SetLabels = ({ isCompact }: SetLabelsProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<View style={[styles.labels, isCompact && styles.labelsCompact]}>
			<Text
				variant="body-small-reg"
				numberOfLines={1}
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={[styles.label, styles.numberLabel]}>
				Série
			</Text>
			<Text
				variant="body-small-reg"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={[styles.label, styles.goalLabel]}>
				Meta
			</Text>
			<Text
				variant="body-small-reg"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={[styles.label, styles.inputLabel]}>
				Feito
			</Text>
			<Text
				variant="body-small-reg"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={[styles.label, styles.checkLabel]}>
				OK
			</Text>
		</View>
	)
}
