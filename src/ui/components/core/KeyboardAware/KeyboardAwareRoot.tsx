import { KeyboardAvoidingView } from "react-native"
import { KeyboardAware } from "./KeyboardAwareTypes"
import { useFieldOwner } from "./useFieldOwner"

export const KeyboardAwareRoot = ({
	bottomSpace = 0,
	...props
}: KeyboardAware.RootProps) => {
	const { states, focusHandlers } = useFieldOwner()

	return (
		<KeyboardAvoidingView
			// Sem behavior, ele acompanha o teclado mas não mexe no conteúdo
			behavior={states.isFieldElsewhere ? undefined : "padding"}
			keyboardVerticalOffset={-bottomSpace}
			{...focusHandlers}
			{...props}
		/>
	)
}
