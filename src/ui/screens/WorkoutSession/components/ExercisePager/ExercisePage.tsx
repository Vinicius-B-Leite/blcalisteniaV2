import { ScrollView, View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { MUSCLES_GROUP_LABELS } from "@/constants"
import { font, useStyles } from "@/themes"
import { SetItem } from "./SetItem"
import { SetLabels } from "./SetLabels"
import { stylesTheme } from "./styles"
import { ExercisePager } from "./types"
import { useExercisePage } from "./useExercisePage"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const ExercisePage = ({
	exercise,
	pageWidth,
	setsProgress,
	suggestedReps,
	typingSetId,
	isResting,
	isCompact,
	onToggleSet,
	onChangeReps,
	onRepsFocus,
	onRepsBlur,
	onRepsSubmit,
	onOpenSuggestedReps,
}: ExercisePager.PageProps) => {
	const styles = useStyles(stylesTheme)
	const { states, actions, refs } = useExercisePage({
		exercise,
		setsProgress,
		typingSetId,
		isResting,
	})

	const isTyping = typingSetId !== null
	const muscleGroupLabel = exercise.musclesGroups
		.map((group) => MUSCLES_GROUP_LABELS[group])
		.join(", ")

	return (
		<View
			style={[styles.page, { width: pageWidth }]}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGE({
				id: exercise.workoutExerciseId,
			})}>
			{!(isCompact && isTyping) && (
				<View style={[styles.exerciseCard, isCompact && styles.exerciseCardCompact]}>
					<View
						style={[
							styles.exerciseInfo,
							isCompact && styles.exerciseInfoCompact,
						]}>
						<Text
							variant="title-large-bold"
							maxFontSizeMultiplier={font.maxScale.sessionContent}
							testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_NAME}>
							{exercise.name}
						</Text>
						<Text
							variant="body-small-reg"
							maxFontSizeMultiplier={font.maxScale.sessionContent}
							style={styles.muscleGroup}
							testID={WORKOUT_SESSION_SCREEN_TEST_IDS.MUSCLE_GROUP}>
							{muscleGroupLabel}
						</Text>
					</View>
					<Pressable.Root
						accessibilityRole="button"
						accessibilityLabel={`Editar exercício ${exercise.name}`}
						style={styles.editButton}
						testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON}>
						<Icon name="edit" size={20} />
					</Pressable.Root>
				</View>
			)}

			{!(isCompact && isResting) && (
				<SetLabels
					isCompact={isCompact}
					onOpenSuggestedReps={onOpenSuggestedReps}
				/>
			)}

			<ScrollView
				ref={refs.setsScrollRef}
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				scrollEventThrottle={16}
				onLayout={actions.handleSetsLayout}
				onScroll={actions.handleSetsScroll}
				style={styles.sets}
				contentContainerStyle={styles.setsContent}>
				{exercise.sets.map((set, index) => (
					<View
						key={set.id}
						onLayout={(event) => actions.handleRowLayout(set.id, event)}>
						<SetItem
							set={set}
							order={index + 1}
							progress={setsProgress[set.id]}
							suggestedReps={suggestedReps[set.id]}
							isCurrent={set.id === states.currentSetId}
							onToggle={() => onToggleSet(set)}
							onChangeReps={(reps) => onChangeReps(set.id, reps)}
							onRepsFocus={() => onRepsFocus(set.id)}
							onRepsBlur={() => onRepsBlur(set.id)}
							onRepsSubmit={onRepsSubmit}
						/>
					</View>
				))}
			</ScrollView>
		</View>
	)
}
