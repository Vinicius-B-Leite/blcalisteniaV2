import { useRef } from "react"
import { MAX_REPS } from "@/constants"
import { ExerciseWithWorkoutSetsModel } from "@/domains/WorkoutExercise"
import { useGetLastSessionByWorkout, WorkoutSessionModel } from "@/domains/WorkoutSession"
import { SuggestedReps } from "../types"

// Metas antigas podem ter decimais ou passar do limite. Aceita, a sugestão vira reps
// feitas, e tem que ser um número que daria para digitar.
const toTypeableReps = (reps: number) => Math.min(Math.round(reps), MAX_REPS)

const getSuggestedReps = (
	exercises: ExerciseWithWorkoutSetsModel[],
	lastSession: WorkoutSessionModel | null,
): SuggestedReps => {
	const suggestions = exercises.flatMap((exercise) => {
		const lastSets =
			lastSession?.exercises.find(({ exerciseId }) => exerciseId === exercise.id)
				?.sets ?? []

		return exercise.sets.map((set, index): [string, number] => [
			set.id,
			toTypeableReps(lastSets[index]?.reps ?? set.reps),
		])
	})

	return Object.fromEntries(suggestions)
}

export const useSuggestedReps = (
	workoutId: string,
	exercises: ExerciseWithWorkoutSetsModel[],
) => {
	const { lastSession, isLoading } = useGetLastSessionByWorkout(workoutId)

	// Vale a primeira resposta, até a tela fechar. Salvar a sessão apaga o cache com a
	// tela ainda aberta: a busca refeita não pode trocar os números nem voltar o
	// carregamento.
	const answerRef = useRef<{ lastSession: WorkoutSessionModel | null } | null>(null)
	if (!answerRef.current && !isLoading) answerRef.current = { lastSession }

	return {
		suggestedReps: getSuggestedReps(
			exercises,
			answerRef.current?.lastSession ?? null,
		),
		isLoading: !answerRef.current,
	}
}
