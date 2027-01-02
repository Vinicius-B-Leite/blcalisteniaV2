import { useAppMutation } from "@/hooks"
import { seedDefaultExercises } from "@/infra/database/seedDefaultExercises"
import { useImageStorage } from "@/infra/services"
import { useAuthRepo } from "@/repos/Auth"
import { useExerciseRepo } from "@/repos/Exercise"
import { useAuth } from "../AuthContext"

// Não mostra toast: quem avisa da falha é o modal, pelo hasFailed
export const useLogout = () => {
	const authRepo = useAuthRepo()
	const exerciseRepo = useExerciseRepo()
	const imageStorage = useImageStorage()
	const { setAuth } = useAuth()

	const { execute, isLoading, error, reset } = useAppMutation<void, void>({
		mutationFn: async () => {
			// Vem antes das fotos: se falhar, os treinos continuam com as imagens deles
			await authRepo.logout()

			// Os dados já foram apagados, então uma falha aqui não impede a saída
			await Promise.allSettled([
				imageStorage.deleteAllImages(),
				seedDefaultExercises(exerciseRepo),
			])
		},
		// Por último, para o Onboarding só aparecer com os exercícios padrão já criados
		onSuccess: () => setAuth(null),
	})

	return { execute, isLoading, hasFailed: !!error, reset }
}
