import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { font, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { FinishSessionModalProps } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const FinishSessionModal = ({
	visible,
	isSaving,
	hasSaveFailed,
	onClose,
	onFinish,
	onFinishWithoutSaving,
}: FinishSessionModalProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} isCloseDisabled={isSaving} onClose={onClose}>
			<Modal.Header />

			<Modal.Title maxFontSizeMultiplier={font.maxScale.sessionContent}>
				Treino concluído!
			</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.FINISH_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={font.maxScale.sessionContent}>
					Você fez todas as séries. Finalize para salvar o treino.
				</Text>

				{/* O toast do app ficaria escondido atrás do modal */}
				{hasSaveFailed && (
					<Text
						style={styles.error}
						variant="body-small-bold"
						accessibilityRole="alert"
						accessibilityLiveRegion="polite"
						maxFontSizeMultiplier={font.maxScale.sessionContent}
						testID={WORKOUT_SESSION_SCREEN_TEST_IDS.FINISH_ERROR}>
						Erro ao salvar. Tente de novo.
					</Text>
				)}

				<View style={styles.buttonsContainer}>
					<Button.Root
						isLoading={isSaving}
						onPress={onFinish}
						testID={WORKOUT_SESSION_SCREEN_TEST_IDS.FINISH_BUTTON}>
						<Button.Content
							style={styles.buttonText}
							maxFontSizeMultiplier={font.maxScale.sessionContent}>
							Finalizar treino
						</Button.Content>
					</Button.Root>

					{hasSaveFailed && (
						<Button.Root
							variant="ghost"
							disabled={isSaving}
							onPress={onFinishWithoutSaving}
							testID={
								WORKOUT_SESSION_SCREEN_TEST_IDS.FINISH_WITHOUT_SAVING_BUTTON
							}>
							<Button.Content
								style={styles.buttonText}
								maxFontSizeMultiplier={font.maxScale.sessionContent}>
								Finalizar sem salvar
							</Button.Content>
						</Button.Root>
					)}
				</View>
			</View>
		</Modal.Root>
	)
}
