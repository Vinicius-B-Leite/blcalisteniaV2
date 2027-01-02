import { LayoutChangeEvent, ScrollView } from "react-native"
import { KeyboardAware } from "./KeyboardAwareTypes"
import { useFieldReveal } from "./useFieldReveal"

export const KeyboardAwareScroll = ({
	onLayout,
	...props
}: KeyboardAware.ScrollProps) => {
	const { refs, actions, focusHandlers } = useFieldReveal()

	const handleLayout = (event: LayoutChangeEvent) => {
		// No Android, a área só encolhe depois do aviso de que o teclado abriu
		actions.revealField()
		onLayout?.(event)
	}

	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			// O toque em um botão vale na primeira vez; no resto do conteúdo, fecha o teclado
			keyboardShouldPersistTaps="handled"
			{...props}
			{...focusHandlers}
			{...refs}
			onLayout={handleLayout}
		/>
	)
}
