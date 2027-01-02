import {
	Modal,
	Button,
	Text,
	Input,
	Icon,
	Pressable,
	INPUT_MASKS,
} from "@/components/core"
import { View } from "react-native"
import { useAppTheme } from "@/themes/hooks"
import { createStyles } from "./styles"

import { useAddExerciseModal } from "./useAddExerciseModal"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../../constants"

type AddExerciseModalProps = {
	visible: boolean
	onClose: () => void
	workoutId: string
	workoutExerciseId?: string
}

export const AddExerciseModal = ({
	visible,
	onClose,
	workoutId,
	workoutExerciseId,
}: AddExerciseModalProps) => {
	const { theme } = useAppTheme()
	const styles = createStyles(theme)
	const { actions, states, form } = useAddExerciseModal({
		workoutId,
		onClose,
		workoutExerciseId,
	})

	return (
		<Modal.Root
			visible={visible}
			isCloseDisabled={states.isAdding}
			onClose={actions.handleClose}>
			<Modal.Header />

			<Modal.Title>
				{states.isEditMode ? "Editar exercício" : "Adicionar exercício"}
			</Modal.Title>

			<Modal.Content style={styles.content}>
				<View style={styles.formSection}>
					{!states.isEditMode && (
						<Pressable.Root
							disabled={states.isAdding}
							onPress={actions.handleSearchExercises}
							testID={
								WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON
							}
							style={styles.searchButton}>
							<Text
								variant="body-large-regular"
								style={styles.searchButtonText}>
								Buscar exercícios
							</Text>
							<Icon name="arrowRightTop" size={20} />
						</Pressable.Root>
					)}

					{/* Sem disabled, o toque leva o foco para um campo que não edita, e o
					    teclado não fecha mais ao tocar fora */}
					<Input.Root control={form.control} name="exerciseName" disabled>
						<Input.Label>Exercício selecionado</Input.Label>
						<Input.FieldWrapper>
							<Input.Field
								placeholder="Selecione um exercício"
								editable={false}
								testID={
									WORKOUT_DETAIL_SCREEN_TEST_IDS.SELECTED_EXERCISE_INPUT
								}
							/>
						</Input.FieldWrapper>
						<Input.Error
							testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.SELECTED_EXERCISE_ERROR}
						/>
					</Input.Root>

					<View style={styles.numberInputs}>
						<View style={styles.numberInputsRow}>
							<View style={[styles.numberInputContainer, styles.column]}>
								<Text
									variant="body-small-bold"
									style={styles.numberInputLabel}>
									Séries
								</Text>
								<Input.Root control={form.control} name="series">
									<Input.FieldWrapper>
										<Input.Field
											keyboardType="numeric"
											placeholder="0"
											testID={
												WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT
											}
											style={styles.numberInputField}
										/>
									</Input.FieldWrapper>
									<Input.Error />
								</Input.Root>
							</View>

							<View style={[styles.numberInputContainer, styles.column]}>
								<Text
									variant="body-small-bold"
									style={styles.numberInputLabel}>
									Repetições
								</Text>
								<Input.Root control={form.control} name="reps">
									<Input.FieldWrapper>
										<Input.Field
											keyboardType="numeric"
											placeholder="0"
											testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT}
											style={styles.numberInputField}
										/>
									</Input.FieldWrapper>
									<Input.Error
										testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_ERROR}
									/>
								</Input.Root>
							</View>
						</View>

						<View style={styles.numberInputContainer}>
							<Text
								variant="body-small-bold"
								style={styles.numberInputLabel}>
								Descanso
							</Text>
							{/* Sem accessible={false}, o leitor de tela para no grupo, e não no campo */}
							<Input.Root
								control={form.control}
								name="rest"
								accessible={false}>
								<Input.FieldWrapper>
									<Input.Field
										mask={INPUT_MASKS.MINUTES_SECONDS}
										keyboardType="number-pad"
										placeholder="00:00"
										accessibilityLabel="Descanso em minutos e segundos"
										testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT}
										style={styles.numberInputField}
									/>
								</Input.FieldWrapper>
								<Input.Error
									style={styles.restError}
									accessibilityRole="alert"
									accessibilityLiveRegion="polite"
									testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_ERROR}
								/>
							</Input.Root>
						</View>
					</View>
				</View>

				<View style={styles.bottomSection}>
					{/* O toast do app ficaria escondido atrás do modal */}
					{states.addErrorMessage && (
						<Text
							variant="body-small-bold"
							style={styles.error}
							accessibilityRole="alert"
							accessibilityLiveRegion="polite"
							testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_ERROR}>
							{states.addErrorMessage}
						</Text>
					)}

					<View style={styles.buttonsWrapper}>
						{states.isEditMode ? (
							<Button.Root
								disabled={!states.isFormValid}
								isLoading={states.isUpdateLoading}
								onPress={actions.handleSave}
								testID={
									WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON
								}>
								<Button.Content>Salvar</Button.Content>
							</Button.Root>
						) : (
							<Button.Root
								disabled={!states.isFormValid}
								isLoading={states.isAdding}
								onPress={actions.handleAdd}
								testID={
									WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON
								}>
								<Button.Content>Adicionar</Button.Content>
							</Button.Root>
						)}

						<Button.Root
							variant="ghost"
							disabled={states.isAdding}
							onPress={actions.handleClose}
							testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CANCEL_BUTTON}>
							<Button.Content>Cancelar</Button.Content>
						</Button.Root>
					</View>
				</View>
			</Modal.Content>
		</Modal.Root>
	)
}
