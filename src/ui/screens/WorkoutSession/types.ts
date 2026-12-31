export type SetProgress = {
	isDone: boolean
	reps: string
	rest: number // descanso total: o planejado mais os "+10"
	isRestSkipped: boolean
}

export type SetsProgress = Record<string, SetProgress>

// Por série: as reps do último treino ou, sem registro, a meta
export type SuggestedReps = Record<string, number>

export type RestTarget = {
	exerciseIndex: number
	setId: string
}
