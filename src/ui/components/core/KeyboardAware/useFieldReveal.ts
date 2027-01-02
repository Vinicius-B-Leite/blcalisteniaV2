import { useCallback, useEffect, useRef } from "react"
import {
	HostInstance,
	Keyboard,
	ScrollView,
	TextInput,
	View,
} from "react-native"
import { useAppTheme } from "@/themes"
import { KeyboardAware } from "./KeyboardAwareTypes"

// Cabe o rótulo que fica acima do campo
const LABEL_SPACE = 48

export const useFieldReveal = () => {
	const { fontScale } = useAppTheme()
	const scrollRef = useRef<ScrollView>(null)
	const contentRef = useRef<View>(null)
	const lastFieldInside = useRef<HostInstance | null>(null)

	// Se o conteúdo não couber acima do teclado, desce o máximo que der, para mostrar os
	// botões, sem passar do campo em uso. O scrollTo para sozinho no fim do conteúdo
	const revealField = useCallback(() => {
		const field = lastFieldInside.current
		const isInUse = field === TextInput.State.currentlyFocusedInput()
		if (!field || !isInUse || !contentRef.current || !Keyboard.isVisible()) return

		field.measureLayout(contentRef.current, (_x, y) => {
			const labelSpace = LABEL_SPACE * fontScale
			scrollRef.current?.scrollTo({ y: Math.max(y - labelSpace, 0) })
		})
	}, [fontScale])

	useEffect(() => {
		const subscription = Keyboard.addListener("keyboardDidShow", revealField)
		return () => subscription.remove()
	}, [revealField])

	const focusHandlers: KeyboardAware.FocusHandlers = {
		onFocus: () => {
			lastFieldInside.current = TextInput.State.currentlyFocusedInput()
			// Ao trocar de campo com o teclado já aberto, ele não avisa de novo
			revealField()
		},
	}

	return {
		// O innerViewRef, do conteúdo que rola, também falta nos tipos do ScrollView
		refs: { ref: scrollRef, innerViewRef: contentRef },
		actions: { revealField },
		focusHandlers,
	}
}
