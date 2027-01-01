import {
	useAddWorkoutExercise,
	useGetExercisesWithSetsByWorkout,
	useUpdateWorkoutExerciseSets,
} from "@/domains/WorkoutExercise"
import { useRouter } from "expo-router"
import { useAddWorkoutExerciseContext } from "@/providers/addWorkoutExercise"
import { FormSchema, schema } from "./schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { useCallback, useEffect, useRef } from "react"
import { AccessibilityInfo, Platform } from "react-native"
import { useForm } from "react-hook-form"
import { AppError } from "@/errors"
import { timeUtils } from "@/utils"

const EMPTY_FORM: FormSchema = {
	exerciseName: "",
	series: "",
	reps: "",
	rest: "",
}

const getAddErrorMessage = (error: unknown) => {
	const isDuplicate = error instanceof AppError && error.statusCode === 409
	return isDuplicate
		? "Este exercício já está no treino."
		: "Erro ao adicionar. Tente de novo."
}

const getSets = ({ series, reps, rest }: FormSchema) =>
	Array.from({ length: Number(series) }, () => ({
		reps: Number(reps),
		rest: timeUtils.parseMinutes(rest),
	}))

// No Android, quem anuncia é o accessibilityLiveRegion, que o iOS não tem
const announceOnIOS = (message: string) => {
	if (Platform.OS !== "ios") return
	AccessibilityInfo.announceForAccessibility(message)
}

export const useAddExerciseModal = ({
	workoutId,
	onClose,
	workoutExerciseId,
}: {
	workoutId: string
	onClose: VoidFunction
	workoutExerciseId?: string
}) => {
	const router = useRouter()
	const isEditMode = !!workoutExerciseId

	const { currentWorkoutExercises, resetCurrentWorkoutExercise } =
		useAddWorkoutExerciseContext()
	const {
		execute: addExercise,
		isLoading: isAdding,
		error: addError,
		reset: resetAddError,
	} = useAddWorkoutExercise()
	const { execute: updateSets, isLoading: isUpdateLoading } =
		useUpdateWorkoutExerciseSets()

	const { exercisesWithSets } = useGetExercisesWithSetsByWorkout(workoutId)
	const editExercise = isEditMode
		? exercisesWithSets.find((e) => e.workoutExerciseId === workoutExerciseId)
		: undefined

	const addErrorMessage = addError ? getAddErrorMessage(addError) : null
	// O carregamento só desabilita o botão no próximo render: segura o segundo toque
	const isAddLockedRef = useRef(false)

	const form = useForm<FormSchema>({
		resolver: zodResolver(schema),
		mode: "onChange",
		defaultValues: EMPTY_FORM,
	})

	const close = () => {
		form.reset(EMPTY_FORM)
		resetAddError()
		resetCurrentWorkoutExercise()
		onClose()
	}

	// Um toque que chega logo depois de fechar encontra o formulário já limpo. Validar
	// assim deixaria os erros à mostra na próxima abertura
	const isReadyToSubmit = () => schema.safeParse(form.getValues()).success

	const submitAdd = form.handleSubmit(async (formValues) => {
		if (!currentWorkoutExercises?.id) return

		try {
			await addExercise({
				exerciseId: currentWorkoutExercises?.id,
				workoutId: workoutId,
				sets: getSets(formValues),
			})
			close()
		} catch (error) {
			announceOnIOS(getAddErrorMessage(error))
		}
	})

	const submitSave = form.handleSubmit(async (formValues) => {
		if (!workoutExerciseId) return

		try {
			await updateSets({ workoutExerciseId, sets: getSets(formValues) })
			close()
		} catch {
			// Error handled via useUpdateWorkoutExerciseSets onError callback
		}
	})

	const handleAdd = async () => {
		if (isAddLockedRef.current || !isReadyToSubmit()) return
		isAddLockedRef.current = true
		try {
			await submitAdd()
		} finally {
			isAddLockedRef.current = false
		}
	}

	const handleSave = async () => {
		if (!isReadyToSubmit()) return
		await submitSave()
	}

	const handleSearchExercises = () => {
		if (isAddLockedRef.current) return
		close()
		router.push({
			pathname: "/(application)/workout/[workoutId]/searchExercises",
			params: { workoutId: workoutId },
		})
	}

	const handleClose = () => {
		// Durante a gravação o modal fica aberto: é nele que o resultado aparece
		if (isAddLockedRef.current) return
		close()
	}

	const applyInitialValuesOnCreateMode = useCallback(() => {
		if (isEditMode) return
		form.reset({
			...EMPTY_FORM,
			exerciseName: currentWorkoutExercises?.name ?? "",
		})
	}, [currentWorkoutExercises])

	const applyInitialValuesOnEditMode = useCallback(() => {
		if (!isEditMode || !editExercise) return
		const sets = editExercise.sets
		form.reset({
			exerciseName: editExercise.name,
			series: sets.length > 0 ? String(sets.length) : "",
			reps: sets.length > 0 ? String(sets[0].reps) : "",
			rest: sets.length > 0 ? timeUtils.formatMinutes(sets[0].rest) : "",
		})
		// Um valor antigo fora do limite bloqueia o salvar: mostra o motivo ao abrir
		if (sets.length > 0) form.trigger(["reps", "rest"])
	}, [editExercise?.workoutExerciseId])

	useEffect(() => {
		applyInitialValuesOnCreateMode()
	}, [applyInitialValuesOnCreateMode])
	useEffect(() => {
		applyInitialValuesOnEditMode()
	}, [applyInitialValuesOnEditMode])

	const restErrorMessage = form.formState.errors.rest?.message
	useEffect(() => {
		if (restErrorMessage) announceOnIOS(restErrorMessage)
	}, [restErrorMessage])

	const isFormValid = form.formState.isValid

	return {
		form,

		states: {
			isFormValid,
			isAdding,
			isUpdateLoading,
			isEditMode,
			addErrorMessage,
		},
		actions: {
			handleSearchExercises,
			handleAdd,
			handleSave,
			handleClose,
		},
	}
}
