import { useSafeAreaInsets } from "react-native-safe-area-context"
import { getFirstName, getInitials, useAuth } from "@/domains/Auth"
import { useAppTheme } from "@/themes"

export const useHome = () => {
	const insets = useSafeAreaInsets()
	const { theme } = useAppTheme()
	const { auth } = useAuth()

	return {
		states: {
			insets,
			theme,
			firstName: auth && getFirstName(auth),
			initials: auth && getInitials(auth),
		},
	}
}
