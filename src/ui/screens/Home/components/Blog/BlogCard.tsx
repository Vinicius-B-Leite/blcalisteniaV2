import { Image, View } from "react-native"
import { Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"
import { Blog } from "./types"

export function BlogCard({ article, onPress }: Blog.CardProps) {
	const styles = useStyles(stylesTheme)
	const { id, title, summary, image } = article

	return (
		<Pressable.Root
			onPress={onPress}
			style={styles.card}
			testID={HOME_SCREEN_TEST_IDS.BLOG_CARD({ id })}>
			<View style={styles.textContainer}>
				<Text
					variant="body-large-bold"
					testID={HOME_SCREEN_TEST_IDS.BLOG_CARD_TITLE}>
					{title}
				</Text>
				<Text
					variant="body-small-reg"
					testID={HOME_SCREEN_TEST_IDS.BLOG_CARD_SUMMARY}>
					{summary}
				</Text>
			</View>

			<Image source={image} style={styles.thumbnail} />
		</Pressable.Root>
	)
}
