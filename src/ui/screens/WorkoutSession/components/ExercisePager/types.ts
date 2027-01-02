import { RefObject } from "react"
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView } from "react-native"
import { ExerciseWithWorkoutSetsModel } from "@/domains/WorkoutExercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { SetProgress, SetsProgress, SuggestedReps } from "../../types"

export namespace ExercisePager {
	type SharedProps = {
		pageWidth: number
		setsProgress: SetsProgress
		suggestedReps: SuggestedReps
		typingSetId: string | null
		isResting: boolean
		isCompact: boolean
		onChangeReps: (setId: string, reps: string) => void
		onRepsFocus: (setId: string) => void
		onRepsBlur: (setId: string) => void
		onRepsSubmit: () => void
		onOpenSuggestedReps: () => void
	}

	export type Props = SharedProps & {
		pagerRef: RefObject<ScrollView | null>
		initialOffset: { x: number; y: number }
		exercises: ExerciseWithWorkoutSetsModel[]
		onToggleSet: (exerciseIndex: number, set: WorkoutExerciseSetModel) => void
		onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
		onScrollBeginDrag: () => void
		onScrollEnd: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
	}

	export type PageProps = SharedProps & {
		exercise: ExerciseWithWorkoutSetsModel
		onToggleSet: (set: WorkoutExerciseSetModel) => void
	}

	export type SetItemProps = {
		set: WorkoutExerciseSetModel
		order: number
		progress?: SetProgress
		suggestedReps: number
		isCurrent: boolean
		onToggle: () => void
		onChangeReps: (reps: string) => void
		onRepsFocus: () => void
		onRepsBlur: () => void
		onRepsSubmit: () => void
	}
}
