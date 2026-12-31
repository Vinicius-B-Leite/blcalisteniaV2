const DAYS_IN_WEEK = 7

// Pelo calendário, e não somando 24 horas: na troca do horário de verão o dia tem 23 ou 25
const addDays = (date: Date, days: number): Date =>
	new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

const getDayRange = (date: Date): { start: Date; end: Date } => ({
	start: addDays(date, 0),
	end: addDays(date, 1),
})

const getWeekDates = (date: Date): Date[] =>
	Array.from({ length: DAYS_IN_WEEK }, (_, weekDay) =>
		addDays(date, weekDay - date.getDay()),
	)

export const dateUtils = {
	getDayRange, // do começo do dia ao começo do dia seguinte, no fuso do aparelho
	getWeekDates, // de domingo a sábado
}
