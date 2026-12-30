import { useAuth } from "@/domains/Auth"
import { useAppMutation } from "@/hooks"
import { useImageStorage } from "@/infra/services"
import { useWorkoutSessionRepo } from "@/repos/WorkoutSession"
import { CreateWorkoutSessionParams } from "../IWorkoutSessionRepo"
import { WorkoutSessionModel } from "../WorkoutSessionModel"

// Sem o handleError padrão: a tela decide onde mostrar a falha, porque o toast
// ficaria escondido atrás de um modal aberto.
export const useCreateWorkoutSession = () => {
	const workoutSessionRepo = useWorkoutSessionRepo()
	const imageStorage = useImageStorage()
	const { auth } = useAuth()

	const { execute, isLoading } = useAppMutation<
		WorkoutSessionModel,
		Omit<CreateWorkoutSessionParams, "userId">
	>({
		mutationFn: async (variables) => {
			if (!auth) throw new Error("Sessão de treino sem usuário logado")

			const { workoutImageUrl } = variables
			return workoutSessionRepo.createSession({
				...variables,
				userId: auth.id,
				workoutImageUrl:
					workoutImageUrl && imageStorage.getImageFileName(workoutImageUrl),
			})
		},
	})

	return { execute, isLoading }
}
