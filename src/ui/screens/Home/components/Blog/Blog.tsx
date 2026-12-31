import { View } from "react-native"
import { Text } from "@/components/core"
import { articles } from "@/constants"
import { useStyles } from "@/themes"
import { BlogCard } from "./BlogCard"
import { stylesTheme } from "./styles"
import { useBlog } from "./useBlog"

export function Blog() {
	const styles = useStyles(stylesTheme)
	const { actions } = useBlog()

	return (
		<View style={styles.container}>
			<Text variant="body-large-bold">Blog</Text>

			<View style={styles.cardsContainer}>
				{articles.map((article) => (
					<BlogCard
						key={article.id}
						article={article}
						onPress={() => actions.handleArticlePress(article.id)}
					/>
				))}
			</View>
		</View>
	)
}
