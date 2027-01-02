import { useMemo } from "react"
import { useAppInfiniteQuery } from "@/hooks"
import { exerciseQueryKeys, useExerciseRepo } from "@/repos/Exercise"
import { ExerciseModel } from "../ExerciseModel"
import { useAuth } from "@/domains/Auth"
import { MuscleGroup } from "@/constants"

type UseGetExercisesParams = {
	searchText?: string
	onlyCustom?: boolean
	muscleGroup?: MuscleGroup
}

export const useGetExercises = ({
	searchText,
	onlyCustom = false,
	muscleGroup,
}: UseGetExercisesParams = {}) => {
	const exerciseRepo = useExerciseRepo()
	const { auth } = useAuth()

	const query = useAppInfiniteQuery<ExerciseModel>({
		queryKey: [
			exerciseQueryKeys.all,
			{ userId: auth?.id, searchText, onlyCustom, muscleGroup },
		],
		queryFn: (page) =>
			exerciseRepo.getAllExercises({
				page,
				limit: 20,
				userId: auth?.id ?? "",
				searchText,
				onlyCustom,
				muscleGroup,
			}),
		// O campo de busca fica dentro da lista: trocá-la pelo carregamento a cada busca
		// fecharia o teclado no meio da digitação
		keepPreviousList: true,
	})

	// Sem isso a lista seria nova a cada render, e a FlashList redesenharia todos os cards
	const exercises = useMemo(
		() => query.data?.pages.flatMap((p) => p.items) ?? [],
		[query.data],
	)

	return {
		exercises,
		isLoading: query.isLoading,
		isFetchingNextPage: query.isFetchingNextPage,
		fetchNextPage: query.fetchNextPage,
		hasNextPage: query.hasNextPage ?? false,
	}
}
