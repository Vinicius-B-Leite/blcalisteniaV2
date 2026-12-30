import { ScrollView } from "react-native"
import { useStyles } from "@/themes"
import { ExercisePage } from "./ExercisePage"
import { stylesTheme } from "./styles"
import { ExercisePager as ExercisePagerTypes } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const ExercisePager = ({
	pagerRef,
	exercises,
	onToggleSet,
	onScroll,
	onScrollBeginDrag,
	onScrollEnd,
	...pageProps
}: ExercisePagerTypes.Props) => {
	const styles = useStyles(stylesTheme)

	return (
		<ScrollView
			ref={pagerRef}
			horizontal
			pagingEnabled
			showsHorizontalScrollIndicator={false}
			keyboardShouldPersistTaps="handled"
			scrollEventThrottle={16}
			onScroll={onScroll}
			onScrollBeginDrag={onScrollBeginDrag}
			onScrollEndDrag={onScrollEnd}
			onMomentumScrollEnd={onScrollEnd}
			style={styles.pager}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER}>
			{exercises.map((exercise, index) => (
				<ExercisePage
					key={exercise.workoutExerciseId}
					exercise={exercise}
					onToggleSet={(set) => onToggleSet(index, set)}
					{...pageProps}
				/>
			))}
		</ScrollView>
	)
}
