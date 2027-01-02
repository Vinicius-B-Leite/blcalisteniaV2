import { View } from "react-native"
import { Button, Header, Input, INPUT_MASKS, Screen, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { EDIT_PROFILE_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useEditProfile } from "./useEditProfile"

export const EditProfile = () => {
	const { states, actions } = useEditProfile()
	const styles = useStyles(stylesTheme)

	return (
		<Screen>
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle>Editar perfil</Header.HorizontalCenterTitle>
			</Header.Root>

			<View style={styles.form}>
				<Input.Root control={states.control} name="name">
					<Input.Label>Nome completo</Input.Label>
					<Input.FieldWrapper>
						<Input.Field
							mask={INPUT_MASKS.PERSON_NAME}
							placeholder="Seu nome"
							editable={!states.isSaving}
							autoCapitalize="words"
							autoComplete="name"
							autoCorrect={false}
							textContentType="name"
							accessibilityLabel="Nome completo"
							testID={EDIT_PROFILE_SCREEN_TEST_IDS.NAME_INPUT}
						/>
					</Input.FieldWrapper>
				</Input.Root>
			</View>

			<View style={styles.footer}>
				{/* Não é um toast: ele cobriria o botão de tentar de novo */}
				{states.hasSaveFailed && (
					<Text
						variant="body-small-bold"
						style={styles.error}
						accessibilityRole="alert"
						accessibilityLiveRegion="polite"
						testID={EDIT_PROFILE_SCREEN_TEST_IDS.SAVE_ERROR}>
						Erro ao salvar. Tente de novo.
					</Text>
				)}

				<Button.Root
					disabled={!states.canSave}
					isLoading={states.isSaving}
					onPress={actions.handleSave}
					testID={EDIT_PROFILE_SCREEN_TEST_IDS.SAVE_BUTTON}>
					<Button.Content>Salvar alterações</Button.Content>
				</Button.Root>
			</View>
		</Screen>
	)
}
