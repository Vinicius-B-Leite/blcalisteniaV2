import { HistoryDayStatus } from "@/domains/WorkoutSession"

const prefix = "history-screen"

// Até onde a fonte do sistema pode aumentar o número do dia: maior que isso, ele sai do
// círculo e a semana passa da altura fixa dela
export const DAY_NUMBER_MAX_FONT_SCALE = 1.3

type DayParams = { date: string } // no formato 2026-10-23

export const HISTORY_SCREEN_TEST_IDS = {
	MONTH_NAME_BUTTON: `${prefix}-month-name-button`,
	MONTH_NAME: `${prefix}-month-name`, // exibe "Outubro 2026" — checar .props.children

	CALENDAR_PAGER: `${prefix}-calendar-pager`,
	CALENDAR_WEEK: `${prefix}-calendar-week`, // estático, um por semana do mês aberto
	DAY: ({ date }: DayParams) => `${prefix}-day-${date}`,
	DAY_DOT: ({ date, status }: DayParams & { status: HistoryDayStatus }) =>
		`${prefix}-day-dot-${date}-${status}`, // um por cor; o dia sem treino marcado não tem

	DAY_MESSAGE: `${prefix}-day-message`, // checar .props.children
	CHOOSE_WORKOUT_BUTTON: `${prefix}-choose-workout-button`,

	SESSION_CARD: `${prefix}-session-card`, // estático, um por treino do dia
	SESSION_CARD_TOGGLE: `${prefix}-session-card-toggle`, // estático, um por card — usar com within()
	SESSION_CARD_IMAGE: `${prefix}-session-card-image`, // estático, um por card
	SESSION_CARD_TITLE: `${prefix}-session-card-title`, // estático, um por card
	SESSION_CARD_SUMMARY: `${prefix}-session-card-summary`, // exibe "1/3 exercícios • 15min", um por card
	EXERCISE_LIST: `${prefix}-exercise-list`, // estático, um por card
	EXERCISE: `${prefix}-exercise`, // estático, um por exercício — checar .props.accessibilityLabel
	EXERCISE_NAME: `${prefix}-exercise-name`, // estático, um por exercício
	EXERCISE_REPS: `${prefix}-exercise-reps`, // exibe "12 · 10 · 8 reps", só nos exercícios feitos

	LOADING_STATE: `${prefix}-loading-state`,
	LOAD_ERROR: `${prefix}-load-error`,
	TRY_AGAIN_BUTTON: `${prefix}-try-again-button`,

	MONTH_PICKER: `${prefix}-month-picker`,
	MONTH_PICKER_YEAR: `${prefix}-month-picker-year`, // checar .props.children
	MONTH_PICKER_PREVIOUS_YEAR_BUTTON: `${prefix}-month-picker-previous-year-button`,
	MONTH_PICKER_NEXT_YEAR_BUTTON: `${prefix}-month-picker-next-year-button`,
	MONTH_PICKER_MONTH: ({ month }: { month: string }) =>
		`${prefix}-month-picker-month-${month}`, // no formato 2026-10
}
