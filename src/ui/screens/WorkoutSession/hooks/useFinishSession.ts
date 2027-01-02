import { useRef, useState } from "react"
import { Keyboard } from "react-native"
import { Toast } from "@/components/core"
import { WorkoutModel } from "@/domains/Workout"
import { ExerciseWithWorkoutSetsModel } from "@/domains/WorkoutExercise"
import {
	CreateWorkoutSessionExerciseParams,
	useCreateWorkoutSession,
} from "@/domains/WorkoutSession"
import { useAppPreventGoBack } from "@/hooks"
import { SetsProgress } from "../types"

type UseFinishSessionParams = {
	workout?: WorkoutModel
	exercises: ExerciseWithWorkoutSetsModel[]
	setsProgress: SetsProgress
	startDate: Date
}

// Entram todos os exercícios do plano, e o que não foi feito fica sem série. As séries são
// só as feitas, com a numeração refeita. Um exercício sem séries no plano fica de fora: não
// há como fazê-lo, e o treino nunca ficaria completo.
const getSessionExercises = (
	exercises: ExerciseWithWorkoutSetsModel[],
	setsProgress: SetsProgress,
): CreateWorkoutSessionExerciseParams[] =>
	exercises
		.filter((exercise) => exercise.sets.length > 0)
		.map((exercise, exerciseIndex) => ({
			exerciseId: exercise.id,
			name: exercise.name,
			musclesGroups: exercise.musclesGroups,
			bannerUrl: exercise.bannerUrl ?? null,
			position: exerciseIndex + 1,
			sets: exercise.sets
				.filter((set) => setsProgress[set.id]?.isDone)
				.map((set, setIndex) => {
					const { reps, rest, isRestSkipped } = setsProgress[set.id]
					return {
						position: setIndex + 1,
						plannedReps: set.reps,
						plannedRest: set.rest,
						reps: Number(reps),
						rest: isRestSkipped ? 0 : rest,
					}
				}),
		}))

export const useFinishSession = ({
	workout,
	exercises,
	setsProgress,
	startDate,
}: UseFinishSessionParams) => {
	const { execute, isLoading: isSaving } = useCreateWorkoutSession()

	// Um estado só para os dois: o iOS não abre dois modais ao mesmo tempo
	const [openModal, setOpenModal] = useState<"exit" | "finish" | null>(null)
	const [hasSaveFailed, setHasSaveFailed] = useState(false)
	// O carregamento só desabilita o botão no próximo render: segura o segundo toque
	const isSaveLockedRef = useRef(false)

	const sessionExercises = getSessionExercises(exercises, setsProgress)
	const doneSetsCount = sessionExercises.flatMap((exercise) => exercise.sets).length

	const openExitModal = () => {
		// O modal abre no rodapé, onde o teclado cobriria os botões
		Keyboard.dismiss()
		setOpenModal("exit")
	}

	const { confirmGoBack, isGoingBack } = useAppPreventGoBack({
		isActive: doneSetsCount > 0,
		onPrevented: openExitModal,
	})

	const openFinishModal = () => {
		setHasSaveFailed(false)
		setOpenModal("finish")
	}

	const handleCloseModal = () => {
		// Durante a gravação o modal fica aberto: é nele que o resultado aparece
		if (isSaveLockedRef.current) return
		setOpenModal(null)
	}

	const leave = () => {
		setOpenModal(null)
		confirmGoBack()
	}

	const save = async (onError: () => void) => {
		if (!workout || isSaveLockedRef.current) return
		isSaveLockedRef.current = true

		try {
			await execute({
				workoutId: workout.id,
				workoutTitle: workout.title,
				workoutDescription: workout.description,
				workoutCategory: workout.category,
				workoutImageUrl: workout.imageUrl,
				startDate,
				endDate: new Date(),
				plannedExercisesCount: sessionExercises.length,
				exercises: sessionExercises,
			})
		} catch {
			isSaveLockedRef.current = false
			onError()
			return
		}

		// Continua travado: a sessão já foi gravada e a tela está saindo
		Toast.show({ variant: "success", message: "Treino finalizado!" })
		leave()
	}

	const handleSaveAndExit = () =>
		save(() => {
			Toast.show({ variant: "error", message: "Erro ao salvar" })
			leave()
		})

	const handleFinish = () => save(() => setHasSaveFailed(true))

	return {
		states: {
			isExitModalVisible: openModal === "exit",
			isFinishModalVisible: openModal === "finish",
			isLeaving: isGoingBack,
			isSaving,
			hasSaveFailed,
			doneSetsCount,
		},
		actions: {
			openFinishModal,
			handleGoBack: doneSetsCount > 0 ? openExitModal : confirmGoBack,
			handleCloseModal,
			handleSaveAndExit,
			handleFinish,
			handleFinishWithoutSaving: leave,
		},
	}
}
