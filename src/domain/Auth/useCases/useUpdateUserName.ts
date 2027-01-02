import { useAppMutation } from "@/hooks"
import { useAuthRepo } from "@/repos/Auth"
import { useAuth } from "../AuthContext"
import { AuthModel } from "../AuthModel"

// Não mostra toast: quem avisa da falha é a tela, pelo hasFailed
export const useUpdateUserName = () => {
	const authRepo = useAuthRepo()
	const { auth, setAuth } = useAuth()

	const { execute, isLoading, error } = useAppMutation<
		AuthModel,
		Pick<AuthModel, "name">
	>({
		mutationFn: async ({ name }) => {
			if (!auth) throw new Error("Mudança de nome sem usuário logado")

			return authRepo.updateName({ id: auth.id, name })
		},
		onSuccess: setAuth,
	})

	return { execute, isLoading, hasFailed: !!error }
}
