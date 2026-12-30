import { useEffect, useState } from "react"
import { Alert, Keyboard, Platform, useWindowDimensions } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useGetWorkoutById } from "@/domains/Workout"
import {
	ExerciseWithWorkoutSetsModel,
	useGetExercisesWithSetsByWorkout,
} from "@/domains/WorkoutExercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { useExercisePager, useRestTimer, useSkippedRest } from "./hooks"
import { RestTarget, SetProgress, SetsProgress } from "./types"

const COMPACT_SCREEN_MAX_HEIGHT = 700
const EXTRA_REST_SECONDS = 10
const PENDING_SET: SetProgress = { isDone: false, reps: "" }

export const useWorkoutSession = () => {
	const router = useRouter()
	const { height } = useWindowDimensions()
	const { workoutId } = useLocalSearchParams<{ workoutId: string }>()

	const { workout, isLoading: isWorkoutLoading } = useGetWorkoutById({
		id: workoutId,
		onError: () => router.back(),
	})

	const { exercisesWithSets, isLoading: isExercisesLoading } =
		useGetExercisesWithSetsByWorkout(workoutId)

	const [setsProgress, setSetsProgress] = useState<SetsProgress>({})
	const [restTarget, setRestTarget] = useState<RestTarget | null>(null)
	const [typingSetId, setTypingSetId] = useState<string | null>(null)
	const [isPendingSetsModalVisible, setIsPendingSetsModalVisible] = useState(false)

	const pager = useExercisePager(exercisesWithSets.length)
	const { skippedRest, remember, forget } = useSkippedRest()

	const isSetPending = (set: WorkoutExerciseSetModel) => !setsProgress[set.id]?.isDone
	const hasPendingSets = (exercise: ExerciseWithWorkoutSetsModel) =>
		exercise.sets.some(isSetPending)

	const firstPendingExerciseIndex = exercisesWithSets.findIndex(hasPendingSets)
	const pendingSetsCount = exercisesWithSets
		.flatMap((exercise) => exercise.sets)
		.filter(isSetPending).length

	const handleRestFinished = () => {
		if (!restTarget) return
		setRestTarget(null)

		if (pendingSetsCount === 0) {
			Alert.alert("Treino finalizado!")
			return
		}

		const { exerciseIndex } = restTarget
		const isStillOnExercise = pager.states.activeIndex === exerciseIndex
		if (!isStillOnExercise || hasPendingSets(exercisesWithSets[exerciseIndex])) return

		const nextPendingExerciseIndex = exercisesWithSets.findIndex(
			(exercise, index) => index > exerciseIndex && hasPendingSets(exercise),
		)
		if (nextPendingExerciseIndex !== -1) {
			pager.actions.goToExercise(nextPendingExerciseIndex)
			return
		}

		// Não há mais para onde avançar, mas séries ficaram para trás
		Keyboard.dismiss()
		setIsPendingSetsModalVisible(true)
	}

	const restTimer = useRestTimer(handleRestFinished)

	const startRest = (target: RestTarget, seconds: number) => {
		forget()
		setRestTarget(target)
		restTimer.start(seconds)
	}

	const updateSetProgress = (setId: string, progress: Partial<SetProgress>) => {
		setSetsProgress((prev) => ({
			...prev,
			[setId]: { ...PENDING_SET, ...prev[setId], ...progress },
		}))
	}

	const completeSet = (exerciseIndex: number, set: WorkoutExerciseSetModel) => {
		// Sem digitar, assume que fez a meta
		const reps = setsProgress[set.id]?.reps || String(set.reps)
		updateSetProgress(set.id, { isDone: true, reps })
		startRest({ exerciseIndex, setId: set.id }, set.rest)
	}

	const returnSetToPending = (setId: string) => {
		updateSetProgress(setId, { isDone: false })
		if (skippedRest?.setId === setId) forget()
		if (restTarget?.setId === setId) {
			restTimer.stop()
			setRestTarget(null)
		}
	}

	const handleToggleSet = (exerciseIndex: number, set: WorkoutExerciseSetModel) => {
		Keyboard.dismiss()

		if (isSetPending(set)) {
			completeSet(exerciseIndex, set)
			return
		}

		returnSetToPending(set.id)
	}

	const handleChangeReps = (setId: string, value: string) => {
		const reps = value.replace(/\D/g, "")
		updateSetProgress(setId, { reps })

		const isDone = setsProgress[setId]?.isDone
		if (isDone && !reps) returnSetToPending(setId)
	}

	const handleConfirmReps = () => {
		const exerciseIndex = exercisesWithSets.findIndex((exercise) =>
			exercise.sets.some((set) => set.id === typingSetId),
		)
		const typingSet = exercisesWithSets[exerciseIndex]?.sets.find(
			(set) => set.id === typingSetId,
		)

		if (typingSet && isSetPending(typingSet) && setsProgress[typingSet.id]?.reps) {
			completeSet(exerciseIndex, typingSet)
		}
		Keyboard.dismiss()
	}

	const handleGoToPendingSet = () => {
		setIsPendingSetsModalVisible(false)
		pager.actions.goToExercise(firstPendingExerciseIndex)
	}

	const handleSkipRest = () => {
		if (!restTarget) return
		remember({ ...restTarget, secondsLeft: restTimer.restSecondsLeft })
		restTimer.stop()
		handleRestFinished()
	}

	const handleUndoSkipRest = () => {
		if (!skippedRest) return
		const { exerciseIndex, setId, secondsLeft, skippedAt } = skippedRest
		forget()

		// O tempo entre pular e desfazer também conta como descanso
		const elapsedSeconds = Math.floor((Date.now() - skippedAt) / 1000)
		const remainingSeconds = secondsLeft - elapsedSeconds
		if (remainingSeconds <= 0) return

		pager.actions.goToExercise(exerciseIndex)
		startRest({ exerciseIndex, setId }, remainingSeconds)
	}

	const handleRepsBlur = (setId: string) => {
		// Ao trocar de campo, o foco do novo pode chegar antes do blur do antigo
		setTypingSetId((prev) => (prev === setId ? null : prev))
	}

	// No Android, fechar o teclado pelo botão voltar não tira o foco do campo. No iOS
	// não pode valer: com teclado físico, o evento chega logo depois do foco.
	useEffect(() => {
		if (Platform.OS !== "android") return

		const subscription = Keyboard.addListener("keyboardDidHide", Keyboard.dismiss)
		return () => subscription.remove()
	}, [])

	return {
		state: {
			workout,
			exercises: exercisesWithSets,
			hasExercises: exercisesWithSets.length > 0,
			isLoading: isWorkoutLoading || isExercisesLoading,
			isCompact: height <= COMPACT_SCREEN_MAX_HEIGHT,
			activeExerciseIndex: pager.states.activeIndex,
			pageWidth: pager.states.pageWidth,
			setsProgress,
			typingSetId,
			isTyping: typingSetId !== null,
			isResting: restTimer.isResting,
			restTime: restTimer.restTime,
			canUndoSkip: skippedRest !== null,
			isPendingSetsModalVisible,
			pendingSetsCount,
		},
		actions: {
			handleToggleSet,
			handleChangeReps,
			handleRepsFocus: setTypingSetId,
			handleRepsBlur,
			handleConfirmReps,
			handleAddRestSeconds: () => restTimer.addSeconds(EXTRA_REST_SECONDS),
			handleSkipRest,
			handleUndoSkipRest,
			handleGoToPendingSet,
			handleClosePendingSetsModal: () => setIsPendingSetsModalVisible(false),
			handlePreviousExercise: () =>
				pager.actions.goToExercise(pager.states.activeIndex - 1),
			handleNextExercise: () =>
				pager.actions.goToExercise(pager.states.activeIndex + 1),
			handlePagerScroll: pager.actions.handlePagerScroll,
			handlePagerScrollBeginDrag: pager.actions.handlePagerScrollBeginDrag,
			handlePagerScrollEnd: pager.actions.handlePagerScrollEnd,
		},
		refs: {
			pagerRef: pager.refs.pagerRef,
		},
	}
}
