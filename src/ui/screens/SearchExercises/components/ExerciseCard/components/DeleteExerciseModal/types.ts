export type DeleteExerciseModalProps = {
	visible: boolean
	exerciseName: string | null
	// Os treinos de onde o exercício também vai sair
	workoutTitles: string[]
	isLoadingWorkouts: boolean
	hasWorkoutsError: boolean
	onClose: () => void
	onConfirm: () => void
	isLoading?: boolean
}
