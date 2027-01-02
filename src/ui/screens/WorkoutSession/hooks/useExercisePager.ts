import { useMemo, useRef, useState } from "react"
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
	// Muda só com a largura, que também remonta a rolagem: ela recomeça no exercício aberto
	const initialOffset = useMemo(
		() => ({ x: activeIndex * pageWidth, y: 0 }),
		[pageWidth],
	)

	const goToExercise = (index: number) => {
		if (index < 0 || index >= exerciseCount || index === activeIndex) return

		// Aberto, o teclado continuaria escrevendo em um campo que saiu da tela
		Keyboard.dismiss()
		targetIndexRef.current = index
		setActiveIndex(index)
		pagerRef.current?.scrollTo({ x: index * pageWidth, animated: true })
	}

	const handlePagerScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		const { contentOffset, layoutMeasurement } = event.nativeEvent

		// Ao dobrar o aparelho ou dividir a tela, o sistema muda a rolagem antes de as
		// páginas terem a nova largura, e a posição seria lida como outro exercício
		const isResizing = Math.abs(layoutMeasurement.width - pageWidth) >= 1
		if (isResizing) return

		const page = Math.round(contentOffset.x / pageWidth)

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
		states: { activeIndex, pageWidth, initialOffset },
		actions: {
			goToExercise,
			handlePagerScroll,
			handlePagerScrollBeginDrag,
			handlePagerScrollEnd,
		},
		refs: { pagerRef },
	}
}
