import { WorkoutSessionExerciseModel, WorkoutSessionModel } from "../WorkoutSessionModel"

// Uma série basta: não existe exercício feito pela metade
export const isExerciseDone = ({ sets }: WorkoutSessionExerciseModel): boolean =>
	sets.length > 0

export const getDoneExercises = ({
	exercises,
}: WorkoutSessionModel): WorkoutSessionExerciseModel[] => exercises.filter(isExerciseDone)
