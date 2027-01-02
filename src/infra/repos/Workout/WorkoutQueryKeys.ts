export const workoutQueryKeys = {
	all: "workouts",
	// Usada depois do `all`: tudo o que muda a lista de treinos também limpa esta leitura
	byExercise: "by-exercise",
	detail: "workout-detail",
	today: "workout-today",
} as const
