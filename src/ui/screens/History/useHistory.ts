import { useEffect, useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Toast } from "@/components/core"
import { getHistoryDay, useGetWorkoutHistory } from "@/domains/WorkoutSession"
import { useAppScreenFocus } from "@/hooks"
import { dateUtils } from "@/utils"
import { useSelectedDate } from "./hooks"

export const useHistory = () => {
	const router = useRouter()
	const insets = useSafeAreaInsets()
	const { showToday } = useLocalSearchParams<{ showToday?: string }>()
	const { states, actions } = useSelectedDate()
	const { today, selectedDate } = states
	const [isMonthPickerVisible, setIsMonthPickerVisible] = useState(false)

	const { history, isLoading, isError, refetch, refetchIfStale } =
		useGetWorkoutHistory({
			month: selectedDate,
			onError: () => {
				// Sem dados, o erro já aparece no lugar do card. Com outra tela aberta, o
				// aviso pareceria uma falha do que a pessoa fez, e abrir o Histórico tenta
				// de novo.
				if (!history || !isFocusedRef.current) return

				Toast.show({
					variant: "error",
					message: "Não foi possível carregar seu histórico.",
				})
			},
		})

	const { isFocusedRef } = useAppScreenFocus(() => {
		actions.updateToday()
		refetchIfStale()
	})

	// Vale uma vez só: a aba continua montada, e o parâmetro que ficasse nela faria o
	// próximo pedido passar despercebido.
	useEffect(() => {
		if (!showToday) return

		actions.selectToday()
		router.setParams({ showToday: undefined })
	}, [showToday])

	const handleMonthPick = (month: Date) => {
		setIsMonthPickerVisible(false)
		if (!dateUtils.isSameMonth(month, selectedDate)) actions.selectMonth(month)
	}

	const handleChooseWorkout = () => {
		router.navigate("/(application)/(tabs)/workout")
	}

	return {
		states: {
			...states,
			insets,
			isMonthPickerVisible,
			isLoading,
			hasLoadFailed: isError && !history,
			day: history && getHistoryDay({ date: selectedDate, today, ...history }),
			isToday: dateUtils.isSameDay(selectedDate, today),
		},
		actions: {
			selectDate: actions.selectDate,
			selectMonth: actions.selectMonth,
			handleMonthPick,
			handleChooseWorkout,
			handleTryAgain: refetch,
			openMonthPicker: () => setIsMonthPickerVisible(true),
			closeMonthPicker: () => setIsMonthPickerVisible(false),
		},
	}
}
