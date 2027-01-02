import { defaultExercises } from "@/constants"
import { IExerciseRepo } from "@/domains/Exercise/IExerciseRepo"

// Ao abrir o app e ao sair da conta, que apaga o banco inteiro
export const seedDefaultExercises = async (exerciseRepo: IExerciseRepo) => {
	const existing = await exerciseRepo.getAllExercises({
		limit: 999,
		page: 0,
		userId: null,
	})
	if (existing.items?.length > 0) return

	await Promise.all(
		defaultExercises.map((exercise) =>
			exerciseRepo.createExercise({ ...exercise, userId: null }),
		),
	)
}
