import { View } from "react-native"
import { Text } from "@/components/core"
import { isExerciseDone, WorkoutSessionExerciseModel } from "@/domains/WorkoutSession"
import { useStyles } from "@/themes"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"

type ExerciseRowProps = {
	exercise: WorkoutSessionExerciseModel
}

// "12, 10 e 8 repetições"
const getSpokenReps = (reps: number[]) => {
	const last = reps.at(-1)
	const list = reps.length > 1 ? `${reps.slice(0, -1).join(", ")} e ${last}` : `${last}`
	return `${list} ${list === "1" ? "repetição" : "repetições"}`
}

export const ExerciseRow = ({ exercise }: ExerciseRowProps) => {
	const styles = useStyles(stylesTheme)
	const isDone = isExerciseDone(exercise)
	const reps = exercise.sets.map((set) => set.reps)

	return (
		<View
			accessible
			accessibilityLabel={
				isDone
					? `${exercise.name}, feito, ${getSpokenReps(reps)}`
					: `${exercise.name}, não feito`
			}
			style={styles.exercise}
			testID={HISTORY_SCREEN_TEST_IDS.EXERCISE}>
			<View style={[styles.dot, isDone ? styles.done : styles.notDone]} />
			<Text
				variant="body-small-reg"
				numberOfLines={1}
				style={styles.exerciseName}
				testID={HISTORY_SCREEN_TEST_IDS.EXERCISE_NAME}>
				{exercise.name}
			</Text>
			{isDone && (
				<Text
					variant="body-small-reg"
					style={styles.exerciseReps}
					testID={HISTORY_SCREEN_TEST_IDS.EXERCISE_REPS}>
					{`${reps.join(" · ")} reps`}
				</Text>
			)}
		</View>
	)
}
