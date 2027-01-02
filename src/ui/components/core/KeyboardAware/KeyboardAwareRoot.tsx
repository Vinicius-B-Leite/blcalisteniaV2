import { KeyboardAvoidingView } from "react-native"
import { KeyboardAware } from "./KeyboardAwareTypes"
import { useFieldOwner } from "./useFieldOwner"
import { useLeftoverSpace } from "./useLeftoverSpace"

export const KeyboardAwareRoot = ({
	bottomSpace = 0,
	...props
}: KeyboardAware.RootProps) => {
	const { states, focusHandlers } = useFieldOwner()
	const hasLeftoverSpace = useLeftoverSpace()
	const shouldStayStill = states.isFieldElsewhere || hasLeftoverSpace

	return (
		<KeyboardAvoidingView
			// Sem behavior, ele acompanha o teclado mas não mexe no conteúdo
			behavior={shouldStayStill ? undefined : "padding"}
			keyboardVerticalOffset={-bottomSpace}
			{...focusHandlers}
			{...props}
		/>
	)
}
