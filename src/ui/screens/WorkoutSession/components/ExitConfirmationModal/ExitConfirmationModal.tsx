import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { font, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { ExitConfirmationModalProps } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const ExitConfirmationModal = ({
	visible,
	doneSetsCount,
	isSaving,
	onClose,
	onConfirm,
}: ExitConfirmationModalProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} isCloseDisabled={isSaving} onClose={onClose}>
			<Modal.Header />

			<Modal.Title maxFontSizeMultiplier={font.maxScale.sessionContent}>
				Sair do treino?
			</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={font.maxScale.sessionContent}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MESSAGE}>
					{doneSetsCount > 1
						? `As ${doneSetsCount} séries que você fez serão salvas.`
						: "A série que você fez será salva."}
				</Text>

				<View style={styles.buttonsContainer}>
					<Button.Root
						isLoading={isSaving}
						onPress={onConfirm}
						testID={
							WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON
						}>
						<Button.Content
							style={styles.buttonText}
							maxFontSizeMultiplier={font.maxScale.sessionContent}>
							Sair e finalizar treino
						</Button.Content>
					</Button.Root>

					<Button.Root
						variant="ghost"
						disabled={isSaving}
						onPress={onClose}
						testID={
							WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_CANCEL_BUTTON
						}>
						<Button.Content
							style={styles.buttonText}
							maxFontSizeMultiplier={font.maxScale.sessionContent}>
							Cancelar
						</Button.Content>
					</Button.Root>
				</View>
			</View>
		</Modal.Root>
	)
}
