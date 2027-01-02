import { useEffect, useMemo, useRef } from "react"
import {
	NativeScrollEvent,
	NativeSyntheticEvent,
	ScrollView,
	useWindowDimensions,
} from "react-native"
import { dateUtils } from "@/utils"
import { Calendar } from "./types"

type UseCalendarPagerParams = Pick<
	Calendar.Props,
	"months" | "selectedDate" | "onDateChange" | "onMonthChange"
>

export const useCalendarPager = ({
	months,
	selectedDate,
	onDateChange,
	onMonthChange,
}: UseCalendarPagerParams) => {
	const { width: pageWidth } = useWindowDimensions()
	const pagerRef = useRef<ScrollView>(null)

	// Ao sair da conta, os limites somem antes da tela, e o mês aberto pode não estar na lista
	const activeIndex = Math.max(
		months.findIndex((month) => dateUtils.isSameMonth(month, selectedDate)),
		0,
	)

	// A página em que a rolagem está. Quando é o dedo que troca de mês, ela já chegou lá.
	const pageRef = useRef(activeIndex)
	// Muda só com a largura, que também remonta a rolagem: ela recomeça no mês aberto
	const initialOffset = useMemo(
		() => ({ x: activeIndex * pageWidth, y: 0 }),
		[pageWidth],
	)
	// O dia que estava aberto quando o deslize começou
	const swipeStartDateRef = useRef<Date | null>(null)

	// O mês também troca pelo modal e pelo "Ver detalhes" da Home. Sem animação: as páginas
	// do caminho estão vazias.
	useEffect(() => {
		if (pageRef.current === activeIndex) return

		pageRef.current = activeIndex
		pagerRef.current?.scrollTo({ x: activeIndex * pageWidth, animated: false })
	}, [activeIndex])

	const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
		const { contentOffset, layoutMeasurement } = nativeEvent

		// Ao dobrar o aparelho ou dividir a tela, o sistema muda a rolagem antes de as
		// páginas terem a nova largura, e a posição seria lida como outro mês
		const isResizing = Math.abs(layoutMeasurement.width - pageWidth) >= 1
		if (isResizing) return

		const position = Math.round(contentOffset.x / pageWidth)
		const page = Math.min(Math.max(position, 0), months.length - 1)
		if (page === pageRef.current) return

		pageRef.current = page
		const month = months[page]
		const swipeStartDate = swipeStartDateRef.current

		// Desistir no meio do deslize não pode trocar o dia que estava aberto
		if (swipeStartDate && dateUtils.isSameMonth(swipeStartDate, month)) {
			onDateChange(swipeStartDate)
			return
		}
		onMonthChange(month)
	}

	const handleScrollBeginDrag = () => {
		swipeStartDateRef.current = selectedDate
	}

	const handleMomentumScrollEnd = () => {
		swipeStartDateRef.current = null
	}

	return {
		states: { activeIndex, pageWidth, initialOffset },
		actions: { handleScroll, handleScrollBeginDrag, handleMomentumScrollEnd },
		refs: { pagerRef },
	}
}
