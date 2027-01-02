import { useEffect, useRef, useState } from "react"
import { LayoutChangeEvent, ScrollView } from "react-native"

type DayLayout = { x: number; width: number }

// Deixa o dia atual no centro da lista, sem a pessoa arrastar
export const useCenteredDay = (todayIndex: number) => {
	const listRef = useRef<ScrollView>(null)
	const listWidthRef = useRef(0)
	const dayLayoutsRef = useRef<Record<number, DayLayout>>({})
	// No fim da semana a lista acaba antes de o dia chegar ao centro: a largura mínima do
	// conteúdo abre o espaço que falta
	const [contentMinWidth, setContentMinWidth] = useState(0)

	const centerToday = () => {
		const listWidth = listWidthRef.current
		const today = dayLayoutsRef.current[todayIndex]
		if (!listWidth || !today) return

		// No começo da semana não há o que rolar para a esquerda
		const offset = Math.max(today.x + today.width / 2 - listWidth / 2, 0)
		setContentMinWidth(offset + listWidth)
		listRef.current?.scrollTo({ x: offset, animated: false })
	}

	// A semana vira com a Home aberta: os dias já estão medidos, e nenhum avisa de novo
	useEffect(centerToday, [todayIndex])

	return {
		refs: { listRef },
		states: { contentMinWidth },
		actions: {
			handleListLayout: ({ nativeEvent }: LayoutChangeEvent) => {
				listWidthRef.current = nativeEvent.layout.width
				centerToday()
			},
			handleDayLayout: (index: number, { nativeEvent }: LayoutChangeEvent) => {
				const { x, width } = nativeEvent.layout
				dayLayoutsRef.current[index] = { x, width }
				if (index === todayIndex) centerToday()
			},
			// Só depois de o espaço extra existir dá para rolar até ele
			handleContentSizeChange: centerToday,
		},
	}
}
