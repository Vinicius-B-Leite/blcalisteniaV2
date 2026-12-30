export type SetProgress = {
	isDone: boolean
	reps: string
}

export type SetsProgress = Record<string, SetProgress>

export type RestTarget = {
	exerciseIndex: number
	setId: string
}
