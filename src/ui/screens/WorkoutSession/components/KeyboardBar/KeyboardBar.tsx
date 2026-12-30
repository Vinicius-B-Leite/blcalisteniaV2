import { View } from "react-native"
import { Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

type KeyboardBarProps = {
	restTime?: string
	onDone: () => void
}

// Fica logo acima do teclado numérico, que não tem tecla de concluir no iOS
export const KeyboardBar = ({ restTime, onDone }: KeyboardBarProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<View
			style={styles.container}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.KEYBOARD_BAR}>
			<Text
				variant="body-large-bold"
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={styles.brandText}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.KEYBOARD_BAR_REST}>
				{restTime ? `Descanso ${restTime}` : ""}
			</Text>
			<Button.Root
				variant="ghost"
				onPress={onDone}
				style={styles.button}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.KEYBOARD_BAR_DONE_BUTTON}>
				<Text
					variant="title-small-bold"
					maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
					style={styles.brandText}>
					Concluir
				</Text>
			</Button.Root>
		</View>
	)
}
