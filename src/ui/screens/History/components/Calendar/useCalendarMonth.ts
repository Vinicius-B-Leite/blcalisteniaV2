import { getHistoryDay, useGetWorkoutHistory } from "@/domains/WorkoutSession"
import { dateUtils } from "@/utils"
import { Calendar } from "./types"

type UseCalendarMonthParams = Pick<
	Calendar.MonthProps,
	"month" | "today" | "firstDate" | "selectedDate"
>

export const useCalendarMonth = ({
	month,
	today,
	firstDate,
	selectedDate,
}: UseCalendarMonthParams) => {
	// Quem busca é a tela, e só o mês aberto. Ler o cache daqui mantém os pontos do mês que
	// está saindo durante o deslize.
	const { history } = useGetWorkoutHistory({ month, isCacheOnly: true })

	const getDay = (date: Date): Calendar.Day => {
		const isDisabled = date < firstDate || date > today

		return {
			date,
			isDisabled,
			isToday: dateUtils.isSameDay(date, today),
			isSelected: !!selectedDate && dateUtils.isSameDay(date, selectedDate),
			status:
				history && !isDisabled
					? getHistoryDay({ date, today, ...history }).status
					: undefined,
		}
	}

	return {
		states: {
			weeks: dateUtils
				.getMonthWeeks(month)
				.map((week) => week.map((date) => date && getDay(date))),
		},
	}
}
