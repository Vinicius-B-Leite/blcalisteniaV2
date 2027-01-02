import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { font, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { SuggestedRepsModalProps } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const SuggestedRepsModal = ({ visible, onClose }: SuggestedRepsModalProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} onClose={onClose}>
			<Modal.Header />

			<Modal.Title maxFontSizeMultiplier={font.maxScale.sessionContent}>
				Repetições sugeridas
			</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SUGGESTED_REPS_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={font.maxScale.sessionContent}>
					As repetições sugeridas são as que você fez no último treino. Sem
					registro, é a meta definida.
				</Text>

				<Button.Root
					onPress={onClose}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SUGGESTED_REPS_CLOSE_BUTTON}>
					<Text
						style={styles.buttonText}
						variant="title-small-bold"
						maxFontSizeMultiplier={font.maxScale.sessionContent}>
						Entendi
					</Text>
				</Button.Root>
			</View>
		</Modal.Root>
	)
}
