import { WeekDaysFrequency } from "@/domains/Workout"
import { dateUtils } from "@/utils"
import {
	HistoryDayModel,
	HistoryDayStatus,
	WorkoutHistoryModel,
} from "../WorkoutHistoryModel"
import { isExerciseDone } from "./getDoneExercises"

type GetHistoryDayParams = WorkoutHistoryModel & {
	date: Date
	today: Date
}

// O treino feito vem antes do marcado: ele conta mesmo sendo outro treino ou em um dia
// sem treino marcado
export const getHistoryDay = ({
	date,
	today,
	sessions,
	schedules,
}: GetHistoryDayParams): HistoryDayModel => {
	const { start, end } = dateUtils.getDayRange(date)
	const daySessions = sessions.filter(
		({ endDate }) => endDate >= start && endDate < end,
	)

	const getStatus = (): HistoryDayStatus => {
		if (daySessions.length > 0) {
			const hasComplete = daySessions.some(({ exercises }) =>
				exercises.every(isExerciseDone),
			)
			return hasComplete ? "complete" : "incomplete"
		}

		// Um dia que ainda não chegou não tem falta, nem um anterior à criação do treino
		const weekDay = start.getDay() as WeekDaysFrequency
		const wasPlanned =
			start <= today &&
			schedules.some(
				({ weekDaysFrequency, createdAt }) =>
					weekDaysFrequency.includes(weekDay) && createdAt < end,
			)
		return wasPlanned ? "missed" : "unplanned"
	}

	return {
		status: getStatus(),
		sessions: daySessions,
	}
}
