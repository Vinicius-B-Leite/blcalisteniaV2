import { useMemo, useState } from "react"
import { useAuth } from "@/domains/Auth"
import { dateUtils } from "@/utils"

const getCurrentDay = () => dateUtils.getDayRange(new Date()).start

// O dia aberto, e com ele o mês, dentro do que o calendário permite: da criação do usuário
// até hoje
export const useSelectedDate = () => {
	const { auth } = useAuth()
	const [today, setToday] = useState(getCurrentDay)
	const [selectedDate, setSelectedDate] = useState(today)

	const { firstDate, months } = useMemo(() => {
		// Com o relógio do aparelho atrasado, a criação pode ficar depois de hoje
		const isCreatedBefore = !!auth && auth.createdAt < today
		const { start } = dateUtils.getDayRange(isCreatedBefore ? auth.createdAt : today)
		return { firstDate: start, months: dateUtils.getMonthsBetween(start, today) }
	}, [auth, today])

	const updateToday = () => {
		const currentDay = getCurrentDay()
		if (dateUtils.isSameDay(currentDay, today)) return

		setToday(currentDay)
		// Em uma troca de fuso, hoje pode voltar um dia
		if (selectedDate > currentDay) setSelectedDate(currentDay)
	}

	const selectToday = () => {
		updateToday()
		setSelectedDate(getCurrentDay())
	}

	const selectMonth = (month: Date) => {
		const date = dateUtils.getSameDayInMonth(today, month)
		setSelectedDate(date < firstDate ? firstDate : date)
	}

	return {
		states: { today, firstDate, months, selectedDate },
		actions: { selectDate: setSelectedDate, selectMonth, selectToday, updateToday },
	}
}
