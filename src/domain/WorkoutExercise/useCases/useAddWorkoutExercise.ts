import { useAppMutation } from "@/hooks"
import { workoutQueryKeys } from "@/repos/Workout"
import { useWorkoutExerciseRepo, workoutExerciseQueryKeys } from "@/repos/WorkoutExercise"
import { useQueryCache } from "@/infra/services"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { WorkoutExerciseModel } from "../WorkoutExerciseModel"

type AddWorkoutExerciseParams = {
	exerciseId: string
	workoutId: string
	sets: Omit<WorkoutExerciseSetModel, "id" | "workoutExerciseId">[]
}

// Sem o handleError padrão: a tela decide onde mostrar a falha, porque o toast
// ficaria escondido atrás do modal de adicionar.
export const useAddWorkoutExercise = () => {
	const workoutExerciseRepo = useWorkoutExerciseRepo()
	const queryCacheService = useQueryCache()

	const { execute, isLoading, error, reset } = useAppMutation<
		WorkoutExerciseModel,
		AddWorkoutExerciseParams
	>({
		mutationFn: ({ exerciseId, workoutId, sets }) =>
			workoutExerciseRepo.addExercise({ exerciseId, workoutId }, sets),
		onSuccess: async (res) => {
			const { workoutId } = res
			await queryCacheService.invalidateCacheMultiple([
				[workoutExerciseQueryKeys.byWorkoutId, { workoutId }],
				[workoutExerciseQueryKeys.byWorkoutIdWithSets, { workoutId }],
				// A lista de treinos mostra quantos exercícios cada um tem
				[workoutQueryKeys.all],
			])
		},
	})

	return { execute, isLoading, error, reset }
}
