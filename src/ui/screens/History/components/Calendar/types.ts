import { HistoryDayStatus } from "@/domains/WorkoutSession"

export namespace Calendar {
	export type Props = {
		months: Date[] // o primeiro dia de cada mês que pode ser aberto
		today: Date
		firstDate: Date
		selectedDate: Date
		onDateChange: (date: Date) => void
		onMonthChange: (month: Date) => void
		onMonthNamePress: () => void
	}

	export type MonthProps = {
		month: Date
		today: Date
		firstDate: Date
		selectedDate: Date | null // nulo nos meses vizinhos, que só aparecem durante o deslize
		width: number
		onDayPress: (date: Date) => void
	}

	export type Day = {
		date: Date
		isToday: boolean
		isSelected: boolean
		isDisabled: boolean
		status?: HistoryDayStatus // falta nos dias bloqueados e enquanto os dados não chegam
	}

	export type DayProps = Day & {
		isFirstWeek: boolean
		onPress: (date: Date) => void
	}
}
