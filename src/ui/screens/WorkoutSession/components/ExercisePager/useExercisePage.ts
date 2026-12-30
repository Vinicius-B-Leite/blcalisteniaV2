import { useCallback, useEffect, useRef } from "react"
import {
	Keyboard,
	LayoutChangeEvent,
	NativeScrollEvent,
	NativeSyntheticEvent,
	ScrollView,
} from "react-native"
import { ExercisePager } from "./types"

type UseExercisePageParams = Pick<
	ExercisePager.PageProps,
	"exercise" | "setsProgress" | "typingSetId" | "isResting"
>

type RowLayout = { y: number; height: number }

export const useExercisePage = ({
	exercise,
	setsProgress,
	typingSetId,
	isResting,
}: UseExercisePageParams) => {
	const setsScrollRef = useRef<ScrollView>(null)
	const rowLayouts = useRef<Record<string, RowLayout>>({})
	const viewport = useRef({ offset: 0, height: 0 })

	const currentSetId = exercise.sets.find((set) => !setsProgress[set.id]?.isDone)?.id
	const visibleSetId = typingSetId ?? (isResting ? currentSetId : undefined)

	// O painel de descanso e o teclado encolhem a lista: rola até a série ficar visível
	const revealSet = useCallback(() => {
		const row = visibleSetId ? rowLayouts.current[visibleSetId] : undefined
		if (!row) return

		const { offset, height } = viewport.current
		const rowBottom = row.y + row.height

		if (rowBottom > offset + height) {
			setsScrollRef.current?.scrollTo({ y: rowBottom - height })
		} else if (row.y < offset) {
			setsScrollRef.current?.scrollTo({ y: row.y })
		}
	}, [visibleSetId])

	useEffect(() => {
		revealSet()
		// Ao abrir o teclado, o iOS rola só até o campo e pode cortar a linha: ajusta de novo
		const subscription = Keyboard.addListener("keyboardDidShow", revealSet)
		return () => subscription.remove()
	}, [revealSet])

	const handleSetsLayout = (event: LayoutChangeEvent) => {
		viewport.current.height = event.nativeEvent.layout.height
		revealSet()
	}

	const handleSetsScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		viewport.current.offset = event.nativeEvent.contentOffset.y
	}

	const handleRowLayout = (setId: string, event: LayoutChangeEvent) => {
		const { y, height } = event.nativeEvent.layout
		rowLayouts.current[setId] = { y, height }
	}

	return {
		states: { currentSetId },
		actions: { handleSetsLayout, handleSetsScroll, handleRowLayout },
		refs: { setsScrollRef },
	}
}
