import { useEffect, useState } from "react"
import { Keyboard, Platform, useWindowDimensions } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useGetWorkoutById } from "@/domains/Workout"
import {
	ExerciseWithWorkoutSetsModel,
	useGetExercisesWithSetsByWorkout,
} from "@/domains/WorkoutExercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import {
	useExercisePager,
	useFinishSession,
	useRestTimer,
	useSkippedRest,
	useSuggestedReps,
} from "./hooks"
import { RestTarget, SetProgress, SetsProgress } from "./types"

const COMPACT_SCREEN_MAX_HEIGHT = 700
const EXTRA_REST_SECONDS = 10
const PENDING_SET: SetProgress = {
	isDone: false,
	reps: "",
	rest: 0,
	isRestSkipped: false,
}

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

	const { suggestedReps, isLoading: isSuggestedRepsLoading } = useSuggestedReps(
		workoutId,
		exercisesWithSets,
	)

	const [startDate] = useState(() => new Date())
	const [setsProgress, setSetsProgress] = useState<SetsProgress>({})
	const [restTarget, setRestTarget] = useState<RestTarget | null>(null)
	const [typingSetId, setTypingSetId] = useState<string | null>(null)
	const [isPendingSetsModalVisible, setIsPendingSetsModalVisible] = useState(false)
	const [isSuggestedRepsModalVisible, setIsSuggestedRepsModalVisible] = useState(false)

	const pager = useExercisePager(exercisesWithSets.length)
	const { skippedRest, remember, forget } = useSkippedRest()
	const finishSession = useFinishSession({
		workout,
		exercises: exercisesWithSets,
		setsProgress,
		startDate,
	})

	const isFinishing =
		finishSession.states.isExitModalVisible ||
		finishSession.states.isFinishModalVisible ||
		finishSession.states.isLeaving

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

	const stopRest = () => {
		restTimer.stop()
		setRestTarget(null)
	}

	const completeSet = (exerciseIndex: number, set: WorkoutExerciseSetModel) => {
		const isLastPendingSet = pendingSetsCount === 1
		setSetsProgress((prev) => ({
			...prev,
			[set.id]: {
				isDone: true,
				// Campo vazio: marcar a série aceita a sugestão
				reps: prev[set.id]?.reps || String(suggestedReps[set.id]),
				rest: isLastPendingSet ? 0 : set.rest,
				isRestSkipped: false,
			},
		}))

		if (isLastPendingSet) {
			forget()
			stopRest()
			finishSession.actions.openFinishModal()
			return
		}

		startRest({ exerciseIndex, setId: set.id }, set.rest)
	}

	const returnSetToPending = (setId: string) => {
		updateSetProgress(setId, { isDone: false })
		if (skippedRest?.setId === setId) forget()
		if (restTarget?.setId === setId) stopRest()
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

		if (typingSet && isSetPending(typingSet)) completeSet(exerciseIndex, typingSet)
		Keyboard.dismiss()
	}

	const handleGoToPendingSet = () => {
		setIsPendingSetsModalVisible(false)
		pager.actions.goToExercise(firstPendingExerciseIndex)
	}

	const handleOpenSuggestedRepsModal = () => {
		// O toque pode chegar antes de o outro modal cobrir a tela
		if (isFinishing) return
		Keyboard.dismiss()
		setIsSuggestedRepsModalVisible(true)
	}

	const handleAddRestSeconds = () => {
		if (!restTarget) return
		const { setId } = restTarget
		restTimer.addSeconds(EXTRA_REST_SECONDS)
		setSetsProgress((prev) => ({
			...prev,
			[setId]: { ...prev[setId], rest: prev[setId].rest + EXTRA_REST_SECONDS },
		}))
	}

	const handleSkipRest = () => {
		if (!restTarget) return
		updateSetProgress(restTarget.setId, { isRestSkipped: true })
		remember({ ...restTarget, secondsLeft: restTimer.restSecondsLeft })
		restTimer.stop()
		handleRestFinished()
	}

	const handleUndoSkipRest = () => {
		if (!skippedRest) return
		const { exerciseIndex, setId, secondsLeft, skippedAt } = skippedRest
		updateSetProgress(setId, { isRestSkipped: false })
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

	// A nova largura remonta os exercícios, e o campo em foco some sem disparar o blur
	useEffect(() => setTypingSetId(null), [pager.states.pageWidth])

	// No Android, fechar o teclado pelo botão voltar não tira o foco do campo. No iOS
	// não pode valer: com teclado físico, o evento chega logo depois do foco.
	useEffect(() => {
		if (Platform.OS !== "android") return

		const subscription = Keyboard.addListener("keyboardDidHide", Keyboard.dismiss)
		return () => subscription.remove()
	}, [])

	// O iOS não abre dois modais ao mesmo tempo: o segundo fica preso, aberto sem
	// aparecer. A explicação espera os de sair e finalizar, e o de pendentes espera todos.
	const canShowPendingSetsModal = !isFinishing && !isSuggestedRepsModalVisible

	return {
		state: {
			workout,
			exercises: exercisesWithSets,
			hasExercises: exercisesWithSets.length > 0,
			isLoading: isWorkoutLoading || isExercisesLoading || isSuggestedRepsLoading,
			isCompact: height <= COMPACT_SCREEN_MAX_HEIGHT,
			activeExerciseIndex: pager.states.activeIndex,
			pageWidth: pager.states.pageWidth,
			pagerInitialOffset: pager.states.initialOffset,
			setsProgress,
			suggestedReps,
			typingSetId,
			isTyping: typingSetId !== null,
			isResting: restTimer.isResting,
			restTime: restTimer.restTime,
			canUndoSkip: skippedRest !== null,
			isPendingSetsModalVisible: canShowPendingSetsModal && isPendingSetsModalVisible,
			pendingSetsCount,
			isSuggestedRepsModalVisible: !isFinishing && isSuggestedRepsModalVisible,
			startDate,
			isExitModalVisible: finishSession.states.isExitModalVisible,
			isFinishModalVisible: finishSession.states.isFinishModalVisible,
			isSaving: finishSession.states.isSaving,
			hasSaveFailed: finishSession.states.hasSaveFailed,
			doneSetsCount: finishSession.states.doneSetsCount,
		},
		actions: {
			handleToggleSet,
			handleChangeReps,
			handleRepsFocus: setTypingSetId,
			handleRepsBlur,
			handleConfirmReps,
			handleAddRestSeconds,
			handleSkipRest,
			handleUndoSkipRest,
			handleGoToPendingSet,
			handleClosePendingSetsModal: () => setIsPendingSetsModalVisible(false),
			handleOpenSuggestedRepsModal,
			handleCloseSuggestedRepsModal: () => setIsSuggestedRepsModalVisible(false),
			handlePreviousExercise: () =>
				pager.actions.goToExercise(pager.states.activeIndex - 1),
			handleNextExercise: () =>
				pager.actions.goToExercise(pager.states.activeIndex + 1),
			handlePagerScroll: pager.actions.handlePagerScroll,
			handlePagerScrollBeginDrag: pager.actions.handlePagerScrollBeginDrag,
			handlePagerScrollEnd: pager.actions.handlePagerScrollEnd,
			handleGoBack: finishSession.actions.handleGoBack,
			handleCloseModal: finishSession.actions.handleCloseModal,
			handleSaveAndExit: finishSession.actions.handleSaveAndExit,
			handleFinish: finishSession.actions.handleFinish,
			handleFinishWithoutSaving: finishSession.actions.handleFinishWithoutSaving,
		},
		refs: {
			pagerRef: pager.refs.pagerRef,
		},
	}
}
