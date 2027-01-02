import { Animated, Image, View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"
import { useAppTheme, useStyles } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { ExerciseRow } from "./ExerciseRow"
import { stylesTheme } from "./styles"
import { useSessionCard } from "./useSessionCard"

type SessionCardProps = {
	session: WorkoutSessionModel
}

export const SessionCard = ({ session }: SessionCardProps) => {
	const styles = useStyles(stylesTheme)
	const { fontScale } = useAppTheme()
	const { states, actions } = useSessionCard(session)

	return (
		<View style={styles.card} testID={HISTORY_SCREEN_TEST_IDS.SESSION_CARD}>
			<Pressable.Root
				onPress={actions.handleToggle}
				accessibilityRole="button"
				accessibilityLabel={states.accessibilityLabel}
				// O `expanded` não diz nada no iOS quando o card está recolhido
				accessibilityValue={{ text: states.isOpen ? "aberto" : "recolhido" }}
				style={styles.toggle}
				testID={HISTORY_SCREEN_TEST_IDS.SESSION_CARD_TOGGLE}>
				<Image
					source={states.image}
					onError={actions.handleImageError}
					style={styles.image}
					testID={HISTORY_SCREEN_TEST_IDS.SESSION_CARD_IMAGE}
				/>
				<View style={styles.info}>
					<Text
						variant="body-small-bold"
						numberOfLines={growLines(1, fontScale)}
						testID={HISTORY_SCREEN_TEST_IDS.SESSION_CARD_TITLE}>
						{session.workoutTitle}
					</Text>
					<Text
						variant="body-small-reg"
						testID={HISTORY_SCREEN_TEST_IDS.SESSION_CARD_SUMMARY}>
						{states.summary}
					</Text>
				</View>
				<View style={styles.icon}>
					<Animated.View style={states.iconStyle}>
						<Icon name="leftArrow" size={16} />
					</Animated.View>
				</View>
			</Pressable.Root>

			{/* Recolhida, a lista continua montada: o leitor de tela não pode chegar nela */}
			<Animated.View
				style={[styles.collapse, states.listStyle]}
				accessibilityElementsHidden={!states.isOpen}
				importantForAccessibility={states.isOpen ? "auto" : "no-hide-descendants"}>
				<View
					style={[
						styles.exercises,
						states.isListMeasured && styles.measuredExercises,
					]}
					onLayout={actions.handleListLayout}
					testID={HISTORY_SCREEN_TEST_IDS.EXERCISE_LIST}>
					{session.exercises.map((exercise) => (
						<ExerciseRow key={exercise.id} exercise={exercise} />
					))}
				</View>
			</Animated.View>
		</View>
	)
}
