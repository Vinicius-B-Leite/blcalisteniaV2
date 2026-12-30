import { useRef, useState } from "react"
import {
	Keyboard,
	NativeScrollEvent,
	NativeSyntheticEvent,
	ScrollView,
	useWindowDimensions,
} from "react-native"

export const useExercisePager = (exerciseCount: number) => {
	const { width: pageWidth } = useWindowDimensions()
	const [activeIndex, setActiveIndex] = useState(0)
	const pagerRef = useRef<ScrollView>(null)
	// Destino de uma rolagem disparada por código. Enquanto ela não chega, as
	// páginas do caminho não podem virar a ativa.
	const targetIndexRef = useRef<number | null>(null)

	const goToExercise = (index: number) => {
		if (index < 0 || index >= exerciseCount || index === activeIndex) return

		// Aberto, o teclado continuaria escrevendo em um campo que saiu da tela
		Keyboard.dismiss()
		targetIndexRef.current = index
		setActiveIndex(index)
		pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true })
	}

	const handlePagerScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		const page = Math.round(event.nativeEvent.contentOffset.x / pageWidth)

		if (targetIndexRef.current !== null) {
			if (page === targetIndexRef.current) targetIndexRef.current = null
			return
		}

		setActiveIndex(Math.min(Math.max(page, 0), exerciseCount - 1))
	}

	const handlePagerScrollBeginDrag = () => {
		Keyboard.dismiss()
		targetIndexRef.current = null
	}

	// Um arrasto pode vencer a rolagem disparada por código, que então nunca chega
	// ao destino: vale a página em que o dedo soltou.
	const handlePagerScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		targetIndexRef.current = null
		handlePagerScroll(event)
	}

	return {
		states: { activeIndex, pageWidth },
		actions: {
			goToExercise,
			handlePagerScroll,
			handlePagerScrollBeginDrag,
			handlePagerScrollEnd,
		},
		refs: { pagerRef },
	}
}
