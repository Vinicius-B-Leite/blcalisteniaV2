import { View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { ExerciseSwitcherProps } from "./types"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const ExerciseSwitcher = ({
	activeIndex,
	exerciseCount,
	onPrevious,
	onNext,
}: ExerciseSwitcherProps) => {
	const styles = useStyles(stylesTheme)

	const isFirst = activeIndex === 0
	const isLast = activeIndex === exerciseCount - 1

	return (
		<View
			style={styles.container}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_SWITCHER}>
			<Pressable.Root
				disabled={isFirst}
				onPress={onPrevious}
				accessibilityRole="button"
				accessibilityLabel="Exercício anterior"
				style={styles.buttonRoot}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PREVIOUS_EXERCISE_BUTTON}>
				<View style={[styles.button, isFirst && styles.buttonDisabled]}>
					<Icon name="leftArrow" size={20} />
					<Text
						variant="title-small-bold"
						numberOfLines={1}
						maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
						style={styles.buttonText}>
						Anterior
					</Text>
				</View>
			</Pressable.Root>

			<Text
				variant="body-small-bold"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={styles.position}
				accessibilityLiveRegion="polite"
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_POSITION}>
				{`${activeIndex + 1} de ${exerciseCount}`}
			</Text>

			<Pressable.Root
				disabled={isLast}
				onPress={onNext}
				accessibilityRole="button"
				accessibilityLabel="Próximo exercício"
				style={styles.buttonRoot}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.NEXT_EXERCISE_BUTTON}>
				<View style={[styles.button, isLast && styles.buttonDisabled]}>
					<Text
						variant="title-small-bold"
						numberOfLines={1}
						maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
						style={styles.buttonText}>
						Próximo
					</Text>
					<View style={styles.nextIcon}>
						<Icon name="leftArrow" size={20} />
					</View>
				</View>
			</Pressable.Root>
		</View>
	)
}
