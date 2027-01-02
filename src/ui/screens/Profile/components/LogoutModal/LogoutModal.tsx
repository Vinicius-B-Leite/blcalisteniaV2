import { View } from "react-native"
import { Button, Modal, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { PROFILE_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"
import { LogoutModalProps } from "./types"

export const LogoutModal = ({
	visible,
	isLoggingOut,
	hasLogoutFailed,
	onClose,
	onConfirm,
}: LogoutModalProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} isCloseDisabled={isLoggingOut} onClose={onClose}>
			<Modal.Header />

			<Modal.Title>Deseja realmente sair da conta?</Modal.Title>

			<View style={styles.content} testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_MODAL}>
				<Text
					variant="body-small-reg"
					style={styles.message}
					testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_MESSAGE}>
					Seus treinos, exercícios criados e histórico serão apagados e não
					poderão ser recuperados.
				</Text>

				{/* O toast do app ficaria escondido atrás do modal */}
				{hasLogoutFailed && (
					<Text
						variant="body-small-bold"
						style={styles.error}
						accessibilityRole="alert"
						accessibilityLiveRegion="polite"
						testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_ERROR}>
						Erro ao sair. Tente de novo.
					</Text>
				)}

				<View style={styles.buttonsContainer}>
					<Button.Root
						variant="danger"
						isLoading={isLoggingOut}
						onPress={onConfirm}
						testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_CONFIRM_BUTTON}>
						<Button.Content>Sair</Button.Content>
					</Button.Root>

					<Button.Root
						variant="ghost"
						disabled={isLoggingOut}
						onPress={onClose}
						testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_CANCEL_BUTTON}>
						<Button.Content>Cancelar</Button.Content>
					</Button.Root>
				</View>
			</View>
		</Modal.Root>
	)
}
