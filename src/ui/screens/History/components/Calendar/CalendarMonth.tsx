import { memo } from "react"
import { View } from "react-native"
import { useStyles } from "@/themes"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { CalendarDay } from "./CalendarDay"
import { stylesTheme } from "./styles"
import { Calendar } from "./types"
import { useCalendarMonth } from "./useCalendarMonth"

// O memo evita redesenhar os meses vizinhos a cada dia tocado
export const CalendarMonth = memo(
	({
		month,
		today,
		firstDate,
		selectedDate,
		width,
		onDayPress,
	}: Calendar.MonthProps) => {
		const styles = useStyles(stylesTheme)
		const { states } = useCalendarMonth({ month, today, firstDate, selectedDate })
		const isActive = selectedDate !== null

		return (
			<View
				style={[styles.month, { width }]}
				accessibilityElementsHidden={!isActive}
				importantForAccessibility={isActive ? "auto" : "no-hide-descendants"}>
				{states.weeks.map((week, weekIndex) => (
					<View
						key={weekIndex}
						style={styles.week}
						testID={HISTORY_SCREEN_TEST_IDS.CALENDAR_WEEK}>
						{week.map((day, weekDay) =>
							day ? (
								<CalendarDay
									key={weekDay}
									{...day}
									isFirstWeek={weekIndex === 0}
									onPress={onDayPress}
								/>
							) : (
								<View key={weekDay} style={styles.emptyDay} />
							),
						)}
					</View>
				))}
			</View>
		)
	},
)

CalendarMonth.displayName = "CalendarMonth"
