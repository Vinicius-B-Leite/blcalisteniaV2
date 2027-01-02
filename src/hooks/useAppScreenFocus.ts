import { useCallback, useRef } from "react"
import { AppState } from "react-native"
import { useFocusEffect } from "expo-router"

// Chama `onFocus` sempre que a pessoa passa a ver a tela: ao abri-la, ao voltar para ela
// e ao trazer o app do segundo plano com ela aberta. Uma aba continua montada quando se
// sai dela, então um efeito de montagem só rodaria na primeira vez.
// Devolve se a tela está aberta, para quem precisa saber disso fora do render.
export const useAppScreenFocus = (onFocus: () => void) => {
	const onFocusRef = useRef(onFocus)
	onFocusRef.current = onFocus
	const isFocusedRef = useRef(false)

	useFocusEffect(
		useCallback(() => {
			isFocusedRef.current = true
			onFocusRef.current()

			const subscription = AppState.addEventListener("change", (state) => {
				if (state === "active") onFocusRef.current()
			})
			return () => {
				isFocusedRef.current = false
				subscription.remove()
			}
		}, []),
	)

	return { isFocusedRef }
}
