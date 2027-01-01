const prefix = "workout-session-screen"

// Até onde a fonte do sistema pode aumentar cada texto. Os controles dividem uma
// largura fixa e, maiores que isso, saem da tela ou tomam o espaço das séries.
// O conteúdo vai até o dobro, o máximo que cabe nas caixas da linha da série.
export const MAX_FONT_SCALE = {
	controls: 1.3,
	content: 2,
}

export const WORKOUT_SESSION_SCREEN_TEST_IDS = {
	LOADING_STATE: `${prefix}-loading-state`,
	EMPTY_STATE: `${prefix}-empty-state`,
	WORKOUT_TITLE: `${prefix}-workout-title`,
	GO_BACK_BUTTON: `${prefix}-go-back-button`,
	SESSION_TIMER: `${prefix}-session-timer`,
	SESSION_TIMER_VALUE: `${prefix}-session-timer-value`, // exibe "MM:SS" ou "H:MM:SS" — checar .props.children

	EXERCISE_PAGER: `${prefix}-exercise-pager`,
	EXERCISE_PAGE: ({ id }: { id: string }) => `${prefix}-exercise-page-${id}`, // uma por exercício — usar com within()
	EXERCISE_NAME: `${prefix}-exercise-name`, // estático, um por página
	MUSCLE_GROUP: `${prefix}-muscle-group`, // estático, um por página
	EDIT_EXERCISE_BUTTON: `${prefix}-edit-exercise-button`, // estático, um por página

	SUGGESTED_REPS_BUTTON: `${prefix}-suggested-reps-button`, // "Feito ?", estático, um por página

	SET_ITEM: `${prefix}-set-item`, // estático, um por série — usar queryAllByTestId para contar
	SET_ITEM_REPS: `${prefix}-set-item-reps`, // meta de reps, estático, um por série — checar .props.children por índice
	SET_ITEM_REST: `${prefix}-set-item-rest`, // "1min 30s de descanso", estático, um por série — checar .props.children por índice
	SET_ITEM_INPUT: ({ id }: { id: string }) => `${prefix}-set-item-input-${id}`, // reps feitas — checar .props.value; sugestão em .props.placeholder
	SET_ITEM_CHECK_BUTTON: ({ id }: { id: string }) =>
		`${prefix}-set-item-check-button-${id}`, // checar .props.accessibilityState?.checked

	EXERCISE_SWITCHER: `${prefix}-exercise-switcher`,
	EXERCISE_POSITION: `${prefix}-exercise-position`, // exibe "1 de 3" — checar .props.children
	PREVIOUS_EXERCISE_BUTTON: `${prefix}-previous-exercise-button`,
	NEXT_EXERCISE_BUTTON: `${prefix}-next-exercise-button`,

	REST_PANEL: `${prefix}-rest-panel`,
	REST_TIMER_VALUE: `${prefix}-rest-timer-value`, // exibe "MM:SS" — checar .props.children
	ADD_REST_SECONDS_BUTTON: `${prefix}-add-rest-seconds-button`,
	SKIP_REST_BUTTON: `${prefix}-skip-rest-button`,

	UNDO_SKIP_BAR: `${prefix}-undo-skip-bar`,
	UNDO_SKIP_BUTTON: `${prefix}-undo-skip-button`,

	KEYBOARD_BAR: `${prefix}-keyboard-bar`,
	KEYBOARD_BAR_REST: `${prefix}-keyboard-bar-rest`, // exibe "Descanso MM:SS" — checar .props.children
	KEYBOARD_BAR_DONE_BUTTON: `${prefix}-keyboard-bar-done-button`,

	PENDING_SETS_MODAL: `${prefix}-pending-sets-modal`,
	PENDING_SETS_MESSAGE: `${prefix}-pending-sets-message`, // checar .props.children
	PENDING_SETS_GO_BUTTON: `${prefix}-pending-sets-go-button`,

	SUGGESTED_REPS_MODAL: `${prefix}-suggested-reps-modal`,
	SUGGESTED_REPS_CLOSE_BUTTON: `${prefix}-suggested-reps-close-button`,

	EXIT_CONFIRMATION_MODAL: `${prefix}-exit-confirmation-modal`,
	EXIT_CONFIRMATION_MESSAGE: `${prefix}-exit-confirmation-message`, // checar .props.children
	EXIT_CONFIRMATION_CANCEL_BUTTON: `${prefix}-exit-confirmation-cancel-button`,
	EXIT_CONFIRMATION_CONFIRM_BUTTON: `${prefix}-exit-confirmation-confirm-button`,

	FINISH_MODAL: `${prefix}-finish-modal`,
	FINISH_ERROR: `${prefix}-finish-error`,
	FINISH_BUTTON: `${prefix}-finish-button`,
	FINISH_WITHOUT_SAVING_BUTTON: `${prefix}-finish-without-saving-button`,
}
