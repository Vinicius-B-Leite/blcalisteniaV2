import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { PendingSetsModalProps } from "./types"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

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

			<Modal.Title>Ainda falta treino</Modal.Title>

			<View
				style={styles.content}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_MODAL}>
				<Text
					style={styles.message}
					variant="body-small-reg"
					maxFontSizeMultiplier={MAX_FONT_SCALE.content}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_MESSAGE}>
					{`Você terminou este exercício, mas ainda tem ${pendingSetsLabel}.`}
				</Text>

				<Button.Root
					onPress={onGoToPendingSet}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.PENDING_SETS_GO_BUTTON}>
					<Text
						style={styles.buttonText}
						variant="title-small-bold"
						maxFontSizeMultiplier={MAX_FONT_SCALE.content}>
						{hasManyPendingSets
							? "Ir para a primeira pendente"
							: "Ir para a série pendente"}
					</Text>
				</Button.Root>
			</View>
		</Modal.Root>
	)
}
