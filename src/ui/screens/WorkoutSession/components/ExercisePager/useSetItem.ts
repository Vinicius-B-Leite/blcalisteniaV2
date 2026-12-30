import { useRef } from "react"
import { TextInput } from "react-native"
import { ExercisePager } from "./types"

type UseSetItemParams = Pick<ExercisePager.SetItemProps, "progress" | "onToggle">

export const useSetItem = ({ progress, onToggle }: UseSetItemParams) => {
	const repsInputRef = useRef<TextInput>(null)

	const handleCheckPress = () => {
		// Sem as repetições a série não conta como feita: pede o valor
		if (!progress?.isDone && !progress?.reps) {
			repsInputRef.current?.focus()
			return
		}

		onToggle()
	}

	return {
		actions: { handleCheckPress },
		refs: { repsInputRef },
	}
}
