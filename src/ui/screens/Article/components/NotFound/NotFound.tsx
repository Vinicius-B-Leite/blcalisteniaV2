import { Image, View } from "react-native"
import { Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { ARTICLE_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"
import { NotFound as NotFoundTypes } from "./types"

export const NotFound = ({ onGoHomePress }: NotFoundTypes.Props) => {
	const styles = useStyles(stylesTheme)

	return (
		<View style={styles.container} testID={ARTICLE_SCREEN_TEST_IDS.NOT_FOUND}>
			<Image
				source={require("@/assets/imgs/blog-not-found.webp")}
				style={styles.image}
			/>

			<View style={styles.textContainer}>
				<Text variant="title" style={styles.text}>
					Artigo não encontrado
				</Text>
				<Text variant="body-large-regular" style={styles.text}>
					O link pode estar errado ou o artigo saiu do app.
				</Text>
			</View>

			<Button.Root
				onPress={onGoHomePress}
				testID={ARTICLE_SCREEN_TEST_IDS.GO_HOME_BUTTON}>
				<Button.Content>Ir para a Home</Button.Content>
			</Button.Root>
		</View>
	)
}
