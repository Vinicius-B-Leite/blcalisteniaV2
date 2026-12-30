export type SetProgress = {
	isDone: boolean
	reps: string
	rest: number // descanso total: o planejado mais os "+10"
	isRestSkipped: boolean
}

export type SetsProgress = Record<string, SetProgress>

export type RestTarget = {
	exerciseIndex: number
	setId: string
}
