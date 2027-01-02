import { Image, ScrollView } from "react-native"
import { Header, Icon, Markdown, Pressable, Screen, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { NotFound } from "./components"
import { ARTICLE_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useArticle } from "./useArticle"

export const Article = () => {
	const { states, actions } = useArticle()
	const styles = useStyles((theme) => stylesTheme(theme, states.insets))
	const { article } = states

	return (
		<Screen style={article && styles.articleScreen}>
			<Header.Root>
				<Header.GoBack>
					<Pressable.Root
						testID={ARTICLE_SCREEN_TEST_IDS.GO_BACK_BUTTON}
						hitSlop={12}
						onPress={actions.handleGoBack}>
						<Icon name="leftArrow" size={24} />
					</Pressable.Root>
				</Header.GoBack>
				<Header.HorizontalCenterTitle>Blog</Header.HorizontalCenterTitle>
			</Header.Root>

			{article ? (
				<ScrollView
					testID={ARTICLE_SCREEN_TEST_IDS.CONTENT}
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}>
					<Image source={article.image} style={styles.image} />
					<Text variant="heading" testID={ARTICLE_SCREEN_TEST_IDS.TITLE}>
						{article.title}
					</Text>
					<Markdown>{article.content}</Markdown>
				</ScrollView>
			) : (
				<NotFound onGoHomePress={actions.handleGoHome} />
			)}
		</Screen>
	)
}
