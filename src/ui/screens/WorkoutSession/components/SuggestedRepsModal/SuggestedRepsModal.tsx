import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { SuggestedRepsModalProps } from "./types"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const SuggestedRepsModal = ({ visible, onClose }: SuggestedRepsModalProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} onClose={onClose}>
			<Modal.Header />

			<Modal.Title maxFontSizeMultiplier={MAX_FONT_SCALE.content}>
				Repetições sugeridas
			</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SUGGESTED_REPS_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={MAX_FONT_SCALE.content}>
					As repetições sugeridas são as que você fez no último treino. Sem
					registro, é a meta definida.
				</Text>

				<Button.Root
					onPress={onClose}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SUGGESTED_REPS_CLOSE_BUTTON}>
					<Text
						style={styles.buttonText}
						variant="title-small-bold"
						maxFontSizeMultiplier={MAX_FONT_SCALE.content}>
						Entendi
					</Text>
				</Button.Root>
			</View>
		</Modal.Root>
	)
}
