import { View } from "react-native"
import { Modal, Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { DeleteExerciseModalProps } from "./types"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "../../../../constants"

export const DeleteExerciseModal = ({
	visible,
	exerciseName,
	workoutTitles,
	isLoadingWorkouts,
	hasWorkoutsError,
	onClose,
	onConfirm,
	isLoading = false,
}: DeleteExerciseModalProps) => {
	const styles = useStyles(stylesTheme)

	const warning = isLoadingWorkouts
		? null
		: getWorkoutsWarning(workoutTitles, hasWorkoutsError)

	return (
		<Modal.Root visible={visible} onClose={onClose}>
			<Modal.Header />

			<Modal.Title>
				Deseja realmente remover o exercício {exerciseName}?
			</Modal.Title>

			{warning !== null && (
				<Text
					style={styles.message}
					variant="body-small-reg"
					testID={
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_WARNING
					}>
					{warning}
				</Text>
			)}

			<View style={styles.buttonsContainer}>
				{/* Espera saber dos treinos, para ninguém confirmar sem ter visto o aviso */}
				<Button.Root
					variant="danger"
					onPress={onConfirm}
					disabled={isLoadingWorkouts}
					isLoading={isLoading}
					testID={
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM
					}>
					<Button.Content>Remover</Button.Content>
				</Button.Root>

				<Button.Root
					variant="ghost"
					onPress={onClose}
					testID={
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL
					}>
					<Button.Content>Cancelar</Button.Content>
				</Button.Root>
			</View>
		</Modal.Root>
	)
}

const getWorkoutsWarning = (workoutTitles: string[], hasError: boolean) => {
	if (hasError) return "Se ele estiver em algum treino, também vai sair dele."
	if (workoutTitles.length === 0) return null
	if (workoutTitles.length === 1) {
		return `Ele também vai sair do treino ${workoutTitles[0]}.`
	}
	return `Ele também vai sair de ${workoutTitles.length} treinos.`
}
