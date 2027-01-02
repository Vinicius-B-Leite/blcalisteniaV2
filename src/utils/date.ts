const DAYS_IN_WEEK = 7

const MONTH_NAMES = [
	"Janeiro",
	"Fevereiro",
	"Março",
	"Abril",
	"Maio",
	"Junho",
	"Julho",
	"Agosto",
	"Setembro",
	"Outubro",
	"Novembro",
	"Dezembro",
]

// Pelo calendário, e não somando 24 horas: na troca do horário de verão o dia tem 23 ou 25
const addDays = (date: Date, days: number): Date =>
	new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

const getMonthStart = (date: Date, monthOffset = 0): Date =>
	new Date(date.getFullYear(), date.getMonth() + monthOffset, 1)

const getDayRange = (date: Date): { start: Date; end: Date } => ({
	start: addDays(date, 0),
	end: addDays(date, 1),
})

const getMonthRange = (date: Date): { start: Date; end: Date } => ({
	start: getMonthStart(date),
	end: getMonthStart(date, 1),
})

const getWeekDates = (date: Date): Date[] =>
	Array.from({ length: DAYS_IN_WEEK }, (_, weekDay) =>
		addDays(date, weekDay - date.getDay()),
	)

const isSameMonth = (a: Date, b: Date): boolean =>
	a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

const isSameDay = (a: Date, b: Date): boolean =>
	isSameMonth(a, b) && a.getDate() === b.getDate()

const getMonthWeeks = (month: Date): (Date | null)[][] => {
	const { start, end } = getMonthRange(month)
	const lastDay = addDays(end, -1).getDate()
	const weekCount = Math.ceil((start.getDay() + lastDay) / DAYS_IN_WEEK)

	return Array.from({ length: weekCount }, (_, week) =>
		getWeekDates(addDays(start, week * DAYS_IN_WEEK)).map((date) =>
			isSameMonth(date, start) ? date : null,
		),
	)
}

const getMonthsBetween = (start: Date, end: Date): Date[] => {
	const count =
		(end.getFullYear() - start.getFullYear()) * MONTH_NAMES.length +
		(end.getMonth() - start.getMonth()) +
		1

	return Array.from({ length: count }, (_, index) => getMonthStart(start, index))
}

const getSameDayInMonth = (date: Date, month: Date): Date => {
	const lastDay = addDays(getMonthRange(month).end, -1)
	return addDays(lastDay, Math.min(date.getDate() - lastDay.getDate(), 0))
}

const getMonthName = (date: Date): string => MONTH_NAMES[date.getMonth()]

const getMonthKey = (date: Date): string =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

const getDayKey = (date: Date): string =>
	`${getMonthKey(date)}-${String(date.getDate()).padStart(2, "0")}`

export const dateUtils = {
	getDayRange, // do começo do dia ao começo do dia seguinte, no fuso do aparelho
	getMonthRange, // do começo do mês ao começo do mês seguinte
	getWeekDates, // de domingo a sábado
	getMonthWeeks, // de domingo a sábado, com null nos dias que são de outro mês
	getMonthsBetween, // o primeiro dia de cada mês, com o do início e o do fim
	getSameDayInMonth, // o mesmo número do dia em outro mês, ou o último dia dele
	getMonthName, // Outubro
	getMonthKey, // 2026-10
	getDayKey, // 2026-10-23
	isSameDay,
	isSameMonth,
}
