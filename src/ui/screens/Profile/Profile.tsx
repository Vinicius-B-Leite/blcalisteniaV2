import { View } from "react-native"
import { Header, Icon, Pressable, Screen, Switch, Text } from "@/components/core"
import { useAppTheme, useStyles } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { Avatar, LogoutModal } from "./components"
import { PROFILE_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useProfile } from "./useProfile"

export const Profile = () => {
	const { states, actions } = useProfile()
	const { fontScale } = useAppTheme()
	const styles = useStyles(stylesTheme)

	return (
		<Screen scrollable>
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle>Perfil</Header.HorizontalCenterTitle>
			</Header.Root>

			<View style={styles.person}>
				<Avatar />

				<View style={styles.nameWrapper}>
					<Text
						variant="title-large-bold"
						numberOfLines={growLines(2, fontScale)}
						style={styles.name}
						testID={PROFILE_SCREEN_TEST_IDS.NAME}>
						{states.name}
					</Text>

					<Pressable.Root
						onPress={actions.handleEditPress}
						accessibilityRole="button"
						hitSlop={8}
						style={styles.editButton}
						testID={PROFILE_SCREEN_TEST_IDS.EDIT_BUTTON}>
						<Text variant="body-large-regular">Editar perfil</Text>
					</Pressable.Root>
				</View>
			</View>

			<View style={styles.options}>
				<View style={styles.option}>
					<Icon name="theme" size={24} />
					{/* O leitor de tela lê este texto junto com a chave */}
					<Text
						variant="body-large-regular"
						style={styles.optionLabel}
						accessibilityElementsHidden
						importantForAccessibility="no">
						Modo escuro
					</Text>
					{/* O app só tem o tema escuro até a troca de tema existir (#27) */}
					<Switch
						value
						disabled
						accessibilityLabel="Modo escuro"
						testID={PROFILE_SCREEN_TEST_IDS.DARK_MODE_SWITCH}
					/>
				</View>

				<Pressable.Root
					onPress={actions.handleLogoutPress}
					accessibilityRole="button"
					style={styles.option}
					testID={PROFILE_SCREEN_TEST_IDS.LOGOUT_BUTTON}>
					<Icon name="logout" size={24} variant="error" />
					<Text
						variant="body-large-regular"
						style={[styles.optionLabel, styles.logoutLabel]}>
						Sair da conta
					</Text>
				</Pressable.Root>
			</View>

			<LogoutModal
				visible={states.isLogoutModalVisible}
				isLoggingOut={states.isLoggingOut}
				hasLogoutFailed={states.hasLogoutFailed}
				onClose={actions.handleLogoutCancel}
				onConfirm={actions.handleLogoutConfirm}
			/>
		</Screen>
	)
}
