import { View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

type SetLabelsProps = {
	isCompact: boolean
	onOpenSuggestedReps: () => void
}

export const SetLabels = ({ isCompact, onOpenSuggestedReps }: SetLabelsProps) => {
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
			<Pressable.Root
				accessibilityRole="button"
				accessibilityLabel="Feito. O que são as repetições sugeridas?"
				style={styles.inputLabelButton}
				onPress={onOpenSuggestedReps}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SUGGESTED_REPS_BUTTON}>
				<Text
					variant="body-small-reg"
					maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
					style={styles.label}>
					Feito
				</Text>
				<Icon name="help" size={12} variant="secondary" />
			</Pressable.Root>
			<Text
				variant="body-small-reg"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={[styles.label, styles.checkLabel]}>
				OK
			</Text>
		</View>
	)
}
