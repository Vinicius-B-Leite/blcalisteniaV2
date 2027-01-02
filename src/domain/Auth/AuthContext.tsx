import { createContext, useContext, useState } from "react"
import { useLogout, useGetCurrentUser, useSignInAsGuest } from "./useCases"
import { AuthModel } from "./AuthModel"

type AuthContextType = {
	auth: AuthModel | null
	loginAsGuest(): Promise<void>
	isLoadingAuth: boolean
	logout: () => Promise<void>
}
export const AuthContext = createContext({} as AuthContextType)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	const signInAsGuest = useSignInAsGuest()
	const _logout = useLogout()
	const getCurrentUser = useGetCurrentUser()

	// undefined: ninguém entrou nem saiu desde que o app abriu, e vale o usuário salvo.
	// Ele é lido no render porque, preenchido depois, o app passaria um instante sem
	// usuário e o link que o abriu seria descartado.
	const [sessionAuth, setSessionAuth] = useState<AuthModel | null>()
	const auth = sessionAuth === undefined ? (getCurrentUser.data ?? null) : sessionAuth

	const loginAsGuest = async () => {
		// O nome é obrigatório no banco, mas o app ainda não pergunta o da pessoa
		const guestUser: Pick<AuthModel, "name"> = {
			name: "Visitante",
		}
		const createdUser = await signInAsGuest.execute({ name: guestUser.name })

		if (createdUser) {
			setSessionAuth(createdUser)
		}
	}

	const logout = async () => {
		await _logout.execute()
		setSessionAuth(null)
	}

	return (
		<AuthContext.Provider
			value={{
				auth,
				loginAsGuest,
				isLoadingAuth: getCurrentUser.isLoading,
				logout,
			}}>
			{children}
		</AuthContext.Provider>
	)
}

export const useAuth = () => {
	return useContext(AuthContext)
}
