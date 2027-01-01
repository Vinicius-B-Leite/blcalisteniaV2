import { PropsWithChildren, useEffect, useRef } from "react"
import { Keyboard, ScrollView, TextInput, View } from "react-native"
import { useAppTheme } from "@/themes/hooks"
import { createStyles } from "./styles"

export const ModalScroll = ({ children }: PropsWithChildren) => {
	const { theme } = useAppTheme()
	const styles = createStyles(theme)
	const scrollRef = useRef<ScrollView>(null)
	const contentRef = useRef<View>(null)

	// Se o modal não couber acima do teclado, desce o máximo que der, para mostrar os
	// botões, sem passar do campo em uso. O scrollTo para sozinho no fim do conteúdo
	useEffect(() => {
		const scrollToFocusedField = () => {
			const field = TextInput.State.currentlyFocusedInput()
			if (!field || !contentRef.current) return

			field.measureLayout(contentRef.current, (_x, y, _width, height) => {
				// Cresce com a fonte, como o rótulo que fica acima do campo
				const labelSpace = height * 2
				scrollRef.current?.scrollTo({ y: Math.max(y - labelSpace, 0) })
			})
		}

		const subscription = Keyboard.addListener(
			"keyboardDidShow",
			scrollToFocusedField,
		)
		return () => subscription.remove()
	}, [])

	return (
		<ScrollView
			ref={scrollRef}
			alwaysBounceVertical={false}
			showsVerticalScrollIndicator={false}
			// O toque em um botão vale na primeira vez; no resto do modal, fecha o teclado
			keyboardShouldPersistTaps="handled">
			<View ref={contentRef} style={styles.scrollContent}>
				{children}
			</View>
		</ScrollView>
	)
}
