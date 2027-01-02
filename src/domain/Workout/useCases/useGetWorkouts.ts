import { useMemo } from "react"
import { useAuth } from "@/domains/Auth"
import { useAppInfiniteQuery } from "@/hooks"
import { workoutQueryKeys, useWorkoutRepo } from "@/repos/Workout"
import { useWorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { WorkoutListItemModel } from "../WorkoutModel"

const WORKOUTS_LIMIT = 20

type UseGetWorkoutsParams = {
	searchText?: string
}

export const useGetWorkouts = ({ searchText }: UseGetWorkoutsParams = {}) => {
	const workoutRepo = useWorkoutRepo()
	const workoutExerciseRepo = useWorkoutExerciseRepo()
	const { auth } = useAuth()

	const {
		data,
		isLoading,
		isFetchingNextPage,
		hasNextPage,
		fetchNextPage,
		refetch,
		isRefetching,
	} = useAppInfiniteQuery<WorkoutListItemModel>({
		queryKey: [workoutQueryKeys.all, { userId: auth?.id, searchText }],
		queryFn: async (page) => {
			if (!auth) throw new Error("Lista de treinos sem usuário logado")

			const { items, hasNextPage } = await workoutRepo.getAllWorkouts({
				userId: auth.id,
				page,
				limit: WORKOUTS_LIMIT,
				searchText,
			})
			// Uma busca para a página toda, e não uma por treino
			const exerciseCounts = await workoutExerciseRepo.getExerciseCountByWorkouts(
				items.map(({ id }) => id),
			)

			return {
				items: items.map((workout) => ({
					...workout,
					exerciseCount: exerciseCounts[workout.id],
				})),
				hasNextPage,
			}
		},
		enabled: !!auth,
	})

	// Sem isso a lista seria nova a cada render, e a FlashList redesenharia todos os cards
	const workouts = useMemo(
		() => data?.pages.flatMap((page) => page.items) ?? [],
		[data],
	)

	return {
		workouts,
		isLoading: isLoading || !auth,
		isFetchingNextPage: isFetchingNextPage ?? false,
		hasNextPage: hasNextPage ?? false,
		fetchNextPage,
		refetch,
		isRefetching,
	}
}
