import { useAuth } from "@/domains/Auth"
import { useAppQuery } from "@/hooks"
import { useWorkoutRepo, workoutQueryKeys } from "@/repos/Workout"
import { useWorkoutSessionRepo } from "@/repos/WorkoutSession"
import { ComumParamsUseCase } from "@/types/comumParamsUseCase"
import { dateUtils } from "@/utils"
import { TodayWorkoutModel, WeekDaysFrequency } from "../WorkoutModel"

// Sem o handleError padrão: ele daria preferência à mensagem do repositório, e a tela
// tem um texto próprio para esta falha.
export const useGetTodayWorkout = ({ onError }: ComumParamsUseCase = {}) => {
	const workoutRepo = useWorkoutRepo()
	const workoutSessionRepo = useWorkoutSessionRepo()
	const { auth } = useAuth()

	const getTodayWorkout = async (): Promise<TodayWorkoutModel> => {
		if (!auth) throw new Error("Treino do dia sem usuário logado")

		const date = new Date()
		const session = await workoutSessionRepo.getLastSessionEndedBetween({
			userId: auth.id,
			...dateUtils.getDayRange(date),
		})
		if (session) return { status: "finished", date, session }

		const workout = await workoutRepo.getLatestWorkoutByWeekDay({
			userId: auth.id,
			weekDay: date.getDay() as WeekDaysFrequency,
		})
		if (workout) return { status: "not-started", date, workout }

		return { status: "no-workout", date }
	}

	const { data, isLoading, refetchIfStale } = useAppQuery<TodayWorkoutModel>({
		// O dia fica fora da chave: a virada do dia não limpa o cache
		queryKey: [workoutQueryKeys.today, { userId: auth?.id }],
		queryFn: getTodayWorkout,
		enabled: !!auth,
		onError,
	})

	return { todayWorkout: data, isLoading: isLoading || !auth, refetchIfStale }
}
