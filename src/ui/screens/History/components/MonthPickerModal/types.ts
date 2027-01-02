export namespace MonthPickerModal {
	export type GridProps = {
		months: Date[] // os que podem ser abertos, do primeiro ao atual
		selectedDate: Date
		onMonthPress: (month: Date) => void
	}

	export type Props = GridProps & {
		visible: boolean
		onClose: () => void
	}
}
