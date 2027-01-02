import { useAppMutation } from "@/hooks"
import { useWorkoutRepo, workoutQueryKeys } from "@/repos/Workout"
import { workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { WorkoutModel } from "../WorkoutModel"
import { useImageStorage, useQueryCache } from "@/infra/services"
import { handleError } from "@/utils"

// Só o que muda. O resto vem do treino salvo, e não do que a tela tinha carregado
type UpdateWorkoutParams = {
	id: string
} & Partial<Omit<WorkoutModel, "id" | "userId">>

export const useUpdateWorkout = () => {
	const workoutRepo = useWorkoutRepo()
	const queryCacheService = useQueryCache()
	const imageStorage = useImageStorage()

	const saveImage = async ({ id, imageUrl }: WorkoutModel) => {
		// As imagens que vêm com o app não viram arquivo
		if (!imageUrl || imageStorage.isLocalImage(imageUrl)) return imageUrl

		const { uri } = await imageStorage.saveImageToAppDirectory(imageUrl, id)
		return uri
	}

	const deleteImage = async ({ imageUrl }: WorkoutModel) => {
		if (!imageUrl || !imageStorage.isAppDirectoryImage(imageUrl)) return

		await imageStorage.deleteImage(imageUrl)
	}

	const { execute, isLoading } = useAppMutation<WorkoutModel, UpdateWorkoutParams>({
		mutationFn: async ({ id, ...changes }) => {
			const savedWorkout = await workoutRepo.getWorkoutById(id)

			if (!savedWorkout) {
				throw new Error("Workout não encontrado")
			}

			const workout = { ...savedWorkout, ...changes }
			const hasNewImage = workout.imageUrl !== savedWorkout.imageUrl
			if (hasNewImage) {
				workout.imageUrl = await saveImage(workout)
			}

			const updatedWorkout = await workoutRepo.updateWorkout(workout)

			// Sem imagem nova, o treino ainda usa o arquivo
			if (hasNewImage) {
				await deleteImage(savedWorkout)
			}

			return updatedWorkout
		},
		onError: (err) => {
			handleError(err, "Ocorreu um erro ao atualizar o treino")
		},
		onSuccess: async (updatedWorkout) => {
			await queryCacheService.invalidateCacheMultiple([
				[workoutQueryKeys.detail, { id: updatedWorkout.id }],
				[workoutQueryKeys.all],
				[workoutQueryKeys.today],
				[workoutSessionQueryKeys.history],
			])
		},
	})

	return { execute, isLoading }
}
