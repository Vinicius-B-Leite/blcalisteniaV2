import { useAuth } from "@/domains/Auth"
import { useAppMutation } from "@/hooks"
import { useWorkoutRepo, workoutQueryKeys } from "@/repos/Workout"
import { workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { WorkoutModel } from "../WorkoutModel"
import { useQueryCache } from "@/infra/services"
import { handleError } from "@/utils"

export const useCreateWorkout = () => {
	const workoutRepo = useWorkoutRepo()
	const queryCacheService = useQueryCache()
	const { auth } = useAuth()

	const { execute, isLoading } = useAppMutation<
		WorkoutModel,
		Omit<WorkoutModel, "id" | "userId">
	>({
		mutationFn: async (variables) => {
			if (!auth) throw new Error("Criação de treino sem usuário logado")

			return await workoutRepo.createWorkout({ ...variables, userId: auth.id })
		},
		onError: (err) => {
			handleError(err, "Ocorreu um erro ao criar o treino")
		},
		onSuccess: async () => {
			await queryCacheService.invalidateCacheMultiple([
				[workoutQueryKeys.all],
				[workoutQueryKeys.today],
				[workoutSessionQueryKeys.history],
			])
		},
	})

	return { execute, isLoading }
}
