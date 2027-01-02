import { useMemo, useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useForm } from "react-hook-form"
import { MuscleGroup } from "@/constants"
import { ExerciseModel, useGetExercises, useDeleteExercise } from "@/domains/Exercise"
import {
	useGetExercisesByWorkout,
	useGetWorkoutsByExercise,
} from "@/domains/WorkoutExercise"

import { useDebounceValue } from "@/hooks"
import { useAddWorkoutExerciseContext } from "@/providers/addWorkoutExercise"
import { useAuth } from "@/domains/Auth"

export const useSearchExercises = () => {
	const router = useRouter()

	const params = useLocalSearchParams<{ workoutId: string }>()
	const workoutId = params?.workoutId

	const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<null | MuscleGroup>(
		null,
	)
	const [onlyCustom, setOnlyCustom] = useState(false)
	const [selectedExercise, setSelectedExercise] = useState<ExerciseModel | null>(null)
	const [isCreateModalVisible, setIsCreateModalVisible] = useState(false)
	const [editingExercise, setEditingExercise] = useState<ExerciseModel | null>(null)
	const [selectedExerciseToDelete, setSelectedExerciseToDelete] =
		useState<ExerciseModel | null>(null)

	const form = useForm({
		defaultValues: {
			searchText: "",
		},
	})

	const searchText = form.watch("searchText")
	const debouncedSearchText = useDebounceValue(searchText)

	const { addWorkoutExercise } = useAddWorkoutExerciseContext()
	const { auth } = useAuth()

	const {
		exercises,
		isLoading: isExercisesLoading,
		isFetchingNextPage,
		hasNextPage,
		fetchNextPage,
	} = useGetExercises({
		searchText: debouncedSearchText,
		muscleGroup: selectedMuscleGroup ?? undefined,
		onlyCustom,
	})

	const { workoutExercises, isLoading: isWorkoutExercisesLoading } =
		useGetExercisesByWorkout(workoutId)

	const { execute: deleteExercise, isLoading: isDeletingExercise } = useDeleteExercise()

	// Só busca com o modal de excluir aberto
	const {
		workouts: workoutsToDeleteFrom,
		isLoading: isLoadingWorkoutsToDeleteFrom,
		isError: hasWorkoutsToDeleteFromError,
	} = useGetWorkoutsByExercise(selectedExerciseToDelete?.id ?? null)

	const isCustomExercise = (exercise: ExerciseModel) =>
		exercise.userId !== null && exercise.userId === auth?.id

	const isExerciseInWorkout = (exercise: ExerciseModel) =>
		workoutExercises.some(({ id }) => id === exercise.id)

	// Tudo que muda o card e não está no exercício: a lista só redesenha os cards quando
	// os dados ou este valor mudam
	const cardsExtraData = useMemo(
		() => ({ selectedExercise, workoutExercises, userId: auth?.id }),
		[selectedExercise, workoutExercises, auth?.id],
	)

	const handleGoBack = () => {
		router.back()
	}

	const handleMuscleGroupSelect = (muscleGroup: MuscleGroup) => {
		const alreadySelected = selectedMuscleGroup === muscleGroup
		if (alreadySelected) {
			return setSelectedMuscleGroup(null)
		}
		setSelectedMuscleGroup(muscleGroup)
	}

	const toggleOnlyCustom = () => {
		setOnlyCustom((prev) => !prev)
	}

	const handleExercisePress = (id: string) => {
		console.log("Exercise pressed:", id)
	}

	const handleFavoritePress = (id: string) => {
		console.log("Favorite pressed:", id)
	}

	const handleToggleExercise = (exercise: ExerciseModel | null) => {
		setSelectedExercise((prev) => {
			if (prev?.id === exercise?.id) {
				return null
			}
			return exercise
		})
	}

	const handleAddExercises = () => {
		if (!selectedExercise) return
		addWorkoutExercise(selectedExercise)
		handleGoBack()
	}

	const handleOpenCreateModal = () => {
		setEditingExercise(null)
		setIsCreateModalVisible(true)
	}

	const handleOpenEditModal = (exercise: ExerciseModel) => {
		setEditingExercise(exercise)
		setIsCreateModalVisible(true)
	}

	const handleCloseModal = () => {
		setIsCreateModalVisible(false)
		setEditingExercise(null)
	}

	const handleOpenDeleteModal = (exercise: ExerciseModel) => {
		setSelectedExerciseToDelete(exercise)
	}

	const handleCloseDeleteModal = () => {
		setSelectedExerciseToDelete(null)
	}

	const handleConfirmDelete = async () => {
		if (!selectedExerciseToDelete || isDeletingExercise) return
		const exerciseId = selectedExerciseToDelete.id
		try {
			await deleteExercise(exerciseId)
			handleCloseDeleteModal()
			setSelectedExercise((prev) => (prev?.id === exerciseId ? null : prev))
		} catch {
			handleCloseDeleteModal()
		}
	}

	const onEndReached = () => {
		if (hasNextPage && !isFetchingNextPage) {
			fetchNextPage()
		}
	}

	return {
		form,
		states: {
			searchText,
			selectedMuscleGroup,
			onlyCustom,
			exercises,
			selectedExercise,
			isLoading: isExercisesLoading || isWorkoutExercisesLoading,
			isFetchingNextPage,
			hasNextPage,
			isCreateModalVisible,
			editingExercise,
			selectedExerciseToDelete,
			isDeletingExercise,
			workoutTitlesToDeleteFrom: workoutsToDeleteFrom.map(({ title }) => title),
			isLoadingWorkoutsToDeleteFrom,
			hasWorkoutsToDeleteFromError,
			isCustomExercise,
			isExerciseInWorkout,
			cardsExtraData,
			hasActiveFilter: debouncedSearchText !== "" || selectedMuscleGroup !== null,
		},
		actions: {
			handleGoBack,
			handleMuscleGroupSelect,
			toggleOnlyCustom,
			handleExercisePress,
			handleFavoritePress,
			handleToggleExercise,
			handleAddExercises,
			handleOpenCreateModal,
			handleOpenEditModal,
			handleCloseModal,
			handleOpenDeleteModal,
			handleCloseDeleteModal,
			handleConfirmDelete,
			onEndReached,
			fetchNextPage,
		},
	}
}
