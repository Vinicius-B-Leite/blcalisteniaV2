import { createContext, useContext, useState } from "react"
// Direto dos arquivos: os outros use cases usam este contexto, e o index faria um ciclo
import { useGetCurrentUser } from "./useCases/useGetCurrentUser"
import { useSignInAsGuest } from "./useCases/useSignInAsGuest"
import { AuthModel } from "./AuthModel"
import { GUEST_NAME } from "./rules"

type AuthContextType = {
	auth: AuthModel | null
	// Para os use cases que mudam o usuário: gravar só no banco não muda o que as telas mostram
	setAuth(auth: AuthModel | null): void
	loginAsGuest(): Promise<void>
	isLoadingAuth: boolean
}
export const AuthContext = createContext({} as AuthContextType)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	const signInAsGuest = useSignInAsGuest()
	const getCurrentUser = useGetCurrentUser()

	// undefined: ninguém entrou nem saiu desde que o app abriu, e vale o usuário salvo.
	// Ele é lido no render porque, preenchido depois, o app passaria um instante sem
	// usuário e o link que o abriu seria descartado.
	const [sessionAuth, setSessionAuth] = useState<AuthModel | null>()
	const auth = sessionAuth === undefined ? (getCurrentUser.data ?? null) : sessionAuth

	const loginAsGuest = async () => {
		const createdUser = await signInAsGuest.execute({ name: GUEST_NAME })

		if (createdUser) {
			setSessionAuth(createdUser)
		}
	}

	return (
		<AuthContext.Provider
			value={{
				auth,
				setAuth: setSessionAuth,
				loginAsGuest,
				isLoadingAuth: getCurrentUser.isLoading,
			}}>
			{children}
		</AuthContext.Provider>
	)
}

export const useAuth = () => {
	return useContext(AuthContext)
}
