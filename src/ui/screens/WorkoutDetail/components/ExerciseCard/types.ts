import { MuscleGroup } from "@/constants"

export namespace ExerciseCard {
	export type Props = {
		id: string
		title: string
		// O repositório em memória dos testes não traz os músculos do exercício adicionado
		muscleGroup?: MuscleGroup[]
		imageUrl?: string | null
		onPress?: () => void
		onEditPress?: () => void
		onDeletePress?: () => void
	}
}
