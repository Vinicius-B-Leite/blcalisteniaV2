import { useAuth } from "@/domains/Auth"
import { useAppQuery } from "@/hooks"
import { useWorkoutSessionRepo, workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { WorkoutSessionModel } from "../WorkoutSessionModel"

// Sem o handleError padrão: a última sessão é só uma referência, e a falta dela não
// impede o treino. A falha chega como se não houvesse sessão.
export const useGetLastSessionByWorkout = (workoutId: string) => {
	const workoutSessionRepo = useWorkoutSessionRepo()
	const { auth } = useAuth()

	const { data, isLoading } = useAppQuery<WorkoutSessionModel | null>({
		queryKey: [
			workoutSessionQueryKeys.lastByWorkout,
			{ userId: auth?.id, workoutId },
		],
		queryFn: async () => {
			if (!auth) throw new Error("Última sessão do treino sem usuário logado")

			return await workoutSessionRepo.getLastSessionByWorkout({
				userId: auth.id,
				workoutId,
			})
		},
		enabled: !!auth,
	})

	return { lastSession: data ?? null, isLoading: isLoading || !auth }
}
