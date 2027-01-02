import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { font, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { PendingSetsModalProps } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const PendingSetsModal = ({
	visible,
	pendingSetsCount,
	onClose,
	onGoToPendingSet,
}: PendingSetsModalProps) => {
	const styles = useStyles(stylesTheme)

	const hasManyPendingSets = pendingSetsCount > 1
	const pendingSetsLabel = hasManyPendingSets
		? `${pendingSetsCount} séries pendentes`
		: "1 série pendente"

	return (
		<Modal.Root visible={visible} onClose={onClose}>
			<Modal.Header />

			<Modal.Title maxFontSizeMultiplier={font.maxScale.sessionContent}>
				Ainda falta treino
			</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={font.maxScale.sessionContent}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_MESSAGE}>
					{`Você terminou este exercício, mas ainda tem ${pendingSetsLabel}.`}
				</Text>

				<Button.Root
					onPress={onGoToPendingSet}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_GO_BUTTON}>
					<Text
						style={styles.buttonText}
						variant="title-small-bold"
						maxFontSizeMultiplier={font.maxScale.sessionContent}>
						{hasManyPendingSets
							? "Ir para a primeira pendente"
							: "Ir para a série pendente"}
					</Text>
				</Button.Root>
			</View>
		</Modal.Root>
	)
}
