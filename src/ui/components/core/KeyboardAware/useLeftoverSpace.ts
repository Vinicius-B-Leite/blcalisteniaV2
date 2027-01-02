import { useEffect, useState } from "react"
import { Keyboard, Platform } from "react-native"

const isAndroid = () => Platform.OS === "android"

// No Android, o KeyboardAvoidingView faz a mesma conta ao abrir e ao fechar o teclado. Ao
// fechar, o aviso traz a altura da área visível no lugar da posição do fim da tela, e sobra
// embaixo um espaço do tamanho da barra de status. No iOS ele zera sozinho
export const useLeftoverSpace = () => {
	const [hasLeftoverSpace, setHasLeftoverSpace] = useState(
		() => isAndroid() && !Keyboard.isVisible(),
	)

	useEffect(() => {
		if (!isAndroid()) return

		const subscriptions = [
			Keyboard.addListener("keyboardDidShow", () => setHasLeftoverSpace(false)),
			Keyboard.addListener("keyboardDidHide", () => setHasLeftoverSpace(true)),
		]
		return () => subscriptions.forEach((subscription) => subscription.remove())
	}, [])

	return hasLeftoverSpace
}
