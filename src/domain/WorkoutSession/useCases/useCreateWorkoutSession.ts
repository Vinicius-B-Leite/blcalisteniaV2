import { useAuth } from "@/domains/Auth"
import { useAppMutation } from "@/hooks"
import { useImageStorage, useQueryCache } from "@/infra/services"
import { workoutQueryKeys } from "@/repos/Workout"
import { useWorkoutSessionRepo, workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { CreateWorkoutSessionParams } from "../IWorkoutSessionRepo"
import { WorkoutSessionModel } from "../WorkoutSessionModel"

// Sem o handleError padrão: a tela decide onde mostrar a falha, porque o toast
// ficaria escondido atrás de um modal aberto.
export const useCreateWorkoutSession = () => {
	const workoutSessionRepo = useWorkoutSessionRepo()
	const imageStorage = useImageStorage()
	const queryCacheService = useQueryCache()
	const { auth } = useAuth()

	const { execute, isLoading } = useAppMutation<
		WorkoutSessionModel,
		Omit<CreateWorkoutSessionParams, "userId">
	>({
		mutationFn: async (variables) => {
			if (!auth) throw new Error("Sessão de treino sem usuário logado")

			const { workoutImageUrl } = variables
			return await workoutSessionRepo.createSession({
				...variables,
				userId: auth.id,
				workoutImageUrl:
					workoutImageUrl && imageStorage.getImageFileName(workoutImageUrl),
			})
		},
		onSuccess: async ({ userId, workoutId }) => {
			await Promise.all([
				queryCacheService.invalidateCacheMultiple([
					[workoutQueryKeys.today],
					[workoutSessionQueryKeys.history],
				]),
				// Apaga em vez de invalidar: a próxima abertura do treino mostraria a sessão
				// antiga e trocaria depois
				queryCacheService.resetCacheSingle([
					workoutSessionQueryKeys.lastByWorkout,
					{ userId, workoutId },
				]),
			])
		},
	})

	return { execute, isLoading }
}
