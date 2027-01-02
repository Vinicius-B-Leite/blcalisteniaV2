import { useAppMutation } from "@/hooks"
import { useExerciseRepo, exerciseQueryKeys } from "@/repos/Exercise"
import { workoutQueryKeys } from "@/repos/Workout"
import { workoutExerciseQueryKeys } from "@/repos/WorkoutExercise"
import { useQueryCache } from "@/infra/services"
import { handleError } from "@/utils"

export const useDeleteExercise = () => {
	const exerciseRepo = useExerciseRepo()
	const queryCacheService = useQueryCache()

	const { execute, isLoading } = useAppMutation<void, string>({
		mutationFn: (id) => exerciseRepo.deleteExercise(id),
		onSuccess: () => {
			queryCacheService.resetCacheSingle([exerciseQueryKeys.all])
			// O exercício excluído sai dos treinos e da contagem de cada um na lista
			queryCacheService.invalidateCacheMultiple([
				[workoutQueryKeys.all],
				[workoutExerciseQueryKeys.byWorkoutId],
				[workoutExerciseQueryKeys.byWorkoutIdWithSets],
			])
		},
		onError: (err) => {
			handleError(err, "Ocorreu um erro ao deletar o exercício")
		},
	})

	return { execute, isLoading }
}
