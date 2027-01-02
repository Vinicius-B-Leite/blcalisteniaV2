import { useAuth } from "@/domains/Auth"
import { useAppQuery } from "@/hooks"
import { useWorkoutRepo } from "@/repos/Workout"
import { useWorkoutSessionRepo, workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { ComumParamsUseCase } from "@/types/comumParamsUseCase"
import { dateUtils } from "@/utils"
import { WorkoutHistoryModel } from "../WorkoutHistoryModel"

type UseGetWorkoutHistoryParams = Pick<ComumParamsUseCase, "onError"> & {
	month: Date // qualquer dia dele
	isCacheOnly?: boolean // devolve o que já foi carregado, sem buscar
}

// Sem o handleError padrão: ele daria preferência à mensagem do repositório, e a tela
// tem um texto próprio para esta falha.
export const useGetWorkoutHistory = ({
	month,
	isCacheOnly = false,
	onError,
}: UseGetWorkoutHistoryParams) => {
	const workoutSessionRepo = useWorkoutSessionRepo()
	const workoutRepo = useWorkoutRepo()
	const { auth } = useAuth()

	const getWorkoutHistory = async (): Promise<WorkoutHistoryModel> => {
		if (!auth) throw new Error("Histórico de treinos sem usuário logado")

		const { start, end } = dateUtils.getMonthRange(month)
		const [sessions, schedules] = await Promise.all([
			workoutSessionRepo.getSessionsEndedBetween({ userId: auth.id, start, end }),
			workoutRepo.getWorkoutSchedules({ userId: auth.id, createdBefore: end }),
		])
		return { sessions, schedules }
	}

	const { data, isLoading, isError, refetch, refetchIfStale } =
		useAppQuery<WorkoutHistoryModel>({
			queryKey: [
				workoutSessionQueryKeys.history,
				{ userId: auth?.id, month: dateUtils.getMonthKey(month) },
			],
			queryFn: getWorkoutHistory,
			enabled: !!auth && !isCacheOnly,
			onError,
		})

	return {
		history: data,
		isLoading: isLoading || !auth,
		isError,
		refetch,
		refetchIfStale,
	}
}
