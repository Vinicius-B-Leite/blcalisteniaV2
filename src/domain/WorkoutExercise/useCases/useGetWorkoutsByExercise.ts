import { useAuth } from "@/domains/Auth"
import { WorkoutModel } from "@/domains/Workout"
import { useAppQuery } from "@/hooks"
import { workoutQueryKeys } from "@/repos/Workout"
import { useWorkoutExerciseRepo } from "@/repos/WorkoutExercise"

// Sem exercício, não busca nada. Sem o handleError padrão: quem usa decide como avisar da
// falha, porque o toast ficaria escondido atrás do modal de excluir.
export const useGetWorkoutsByExercise = (exerciseId: string | null) => {
	const workoutExerciseRepo = useWorkoutExerciseRepo()
	const { auth } = useAuth()

	const { data, isLoading, isRefetching, isError } = useAppQuery<
		Pick<WorkoutModel, "id" | "title">[]
	>({
		queryKey: [
			workoutQueryKeys.all,
			workoutQueryKeys.byExercise,
			{ userId: auth?.id, exerciseId },
		],
		queryFn: async () => {
			if (!auth || !exerciseId) throw new Error("Busca de treinos sem exercício")

			return workoutExerciseRepo.getWorkoutsByExercise({
				exerciseId,
				userId: auth.id,
			})
		},
		enabled: !!auth && exerciseId !== null,
	})

	return {
		workouts: data ?? [],
		// Um resultado que está sendo relido pode ter mudado: também conta como carregando
		isLoading: isLoading || isRefetching,
		isError,
	}
}
