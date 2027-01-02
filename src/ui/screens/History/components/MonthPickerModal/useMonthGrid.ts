import { useState } from "react"
import { dateUtils } from "@/utils"
import { MonthPickerModal } from "./types"

const MONTHS_IN_YEAR = 12

// O modal desmonta a grade ao fechar: a cada abertura, o ano volta a ser o do mês aberto
export const useMonthGrid = ({
	months,
	selectedDate,
}: Pick<MonthPickerModal.GridProps, "months" | "selectedDate">) => {
	const [year, setYear] = useState(selectedDate.getFullYear())

	const firstYear = months[0].getFullYear()
	const lastYear = months[months.length - 1].getFullYear()

	return {
		states: {
			year,
			isPreviousYearDisabled: year <= firstYear,
			isNextYearDisabled: year >= lastYear,
			options: Array.from({ length: MONTHS_IN_YEAR }, (_, index) => {
				const month = new Date(year, index, 1)
				return {
					month,
					isSelected: dateUtils.isSameMonth(month, selectedDate),
					isDisabled: !months.some((m) => dateUtils.isSameMonth(m, month)),
				}
			}),
		},
		actions: {
			handlePreviousYear: () => setYear(year - 1),
			handleNextYear: () => setYear(year + 1),
		},
	}
}
