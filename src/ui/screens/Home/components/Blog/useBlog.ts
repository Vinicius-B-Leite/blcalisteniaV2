import { useRouter } from "expo-router"

export const useBlog = () => {
	const router = useRouter()

	const handleArticlePress = (articleId: string) => {
		router.push({
			pathname: "/(application)/article/[articleId]",
			params: { articleId },
		})
	}

	return { actions: { handleArticlePress } }
}
