import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useAuth } from "@/domains/Auth"
import { useAppTheme } from "@/themes"

export const useHome = () => {
	const insets = useSafeAreaInsets()
	const { theme } = useAppTheme()
	const { logout } = useAuth()

	const handleNotificationsPress = () => {
		logout()
	}

	return {
		actions: { handleNotificationsPress },
		states: {
			insets,
			theme,
		},
		refs: {},
	}
}
