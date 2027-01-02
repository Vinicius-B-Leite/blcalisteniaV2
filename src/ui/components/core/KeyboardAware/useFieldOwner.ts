import { useEffect, useRef, useState } from "react"
import { HostInstance, Keyboard, TextInput } from "react-native"
import { KeyboardAware } from "./KeyboardAwareTypes"

// O aviso do teclado chega a todas as telas montadas e aos modais. Só quem tem o campo em
// uso se ajusta: senão a tela de trás apareceria encolhida ao voltar com o teclado aberto
export const useFieldOwner = () => {
	const lastFieldInside = useRef<HostInstance | null>(null)
	const [isFieldElsewhere, setIsFieldElsewhere] = useState(false)

	useEffect(() => {
		// Espera o teclado terminar de abrir: no começo, o foco pode ainda não ter chegado,
		// e quem tem o campo precisa subir junto com o teclado
		const checkOwner = () => {
			const field: HostInstance | null = TextInput.State.currentlyFocusedInput()
			setIsFieldElsewhere(field !== null && field !== lastFieldInside.current)
		}

		const subscriptions = [
			Keyboard.addListener("keyboardDidShow", checkOwner),
			Keyboard.addListener("keyboardDidHide", checkOwner),
		]
		return () => subscriptions.forEach((subscription) => subscription.remove())
	}, [])

	const focusHandlers: KeyboardAware.FocusHandlers = {
		onFocus: (event) => {
			// O campo de um modal não é da tela que abriu o modal
			event.stopPropagation()
			lastFieldInside.current = TextInput.State.currentlyFocusedInput()
			setIsFieldElsewhere(false)
		},
	}

	return { states: { isFieldElsewhere }, focusHandlers }
}
