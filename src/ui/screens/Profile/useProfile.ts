import { useState } from "react"
import { useRouter } from "expo-router"
import { useAuth, useLogout } from "@/domains/Auth"

export const useProfile = () => {
	const router = useRouter()
	const { auth } = useAuth()
	const { execute: logout, isLoading, hasFailed, reset } = useLogout()
	const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false)

	const handleEditPress = () => {
		router.push("/(application)/editProfile")
	}

	const handleLogoutPress = () => {
		// O erro da tentativa anterior não aparece ao abrir de novo
		reset()
		setIsLogoutModalVisible(true)
	}

	const handleLogoutCancel = () => {
		setIsLogoutModalVisible(false)
	}

	const handleLogoutConfirm = async () => {
		try {
			// Sem usuário, o app volta sozinho ao Onboarding, e o modal sai junto com a tela
			await logout()
		} catch {
			// O modal continua aberto e mostra o erro pelo hasLogoutFailed
		}
	}

	return {
		states: {
			name: auth?.name,
			isLogoutModalVisible,
			isLoggingOut: isLoading,
			hasLogoutFailed: hasFailed,
		},
		actions: {
			handleEditPress,
			handleLogoutPress,
			handleLogoutCancel,
			handleLogoutConfirm,
		},
	}
}
