import { View } from "react-native"
import { Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"

type LoadErrorProps = {
	onTryAgainPress: () => void
}

export const LoadError = ({ onTryAgainPress }: LoadErrorProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<View style={styles.container} testID={HISTORY_SCREEN_TEST_IDS.LOAD_ERROR}>
			<Text
				variant="body-large-bold"
				accessibilityRole="alert"
				accessibilityLiveRegion="polite"
				style={styles.message}>
				Não foi possível carregar seu histórico.
			</Text>
			<Pressable.Root
				onPress={onTryAgainPress}
				accessibilityRole="button"
				style={styles.tryAgainButton}
				testID={HISTORY_SCREEN_TEST_IDS.TRY_AGAIN_BUTTON}>
				<Text variant="body-large-bold" style={styles.tryAgainText}>
					Tentar de novo
				</Text>
			</Pressable.Root>
		</View>
	)
}
