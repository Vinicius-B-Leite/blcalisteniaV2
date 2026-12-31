import { useLocalSearchParams, useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { articles } from "@/constants"

export const useArticle = () => {
	const router = useRouter()
	const insets = useSafeAreaInsets()
	const { articleId } = useLocalSearchParams<{ articleId: string }>()

	const article = articles.find(({ id }) => id === articleId)

	const handleGoHome = () => {
		// Tira esta tela do histórico: voltar, na Home, não a reabre
		router.dismissTo("/(application)/(tabs)/home")
	}

	const handleGoBack = () => {
		// Aberto por um link, com o app fechado, não há tela anterior
		if (!router.canGoBack()) {
			handleGoHome()
			return
		}

		router.back()
	}

	return {
		states: { insets, article },
		actions: { handleGoBack, handleGoHome },
	}
}
