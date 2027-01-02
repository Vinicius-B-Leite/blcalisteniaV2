import { View } from "react-native"
import { Pressable, Text } from "@/components/core"
import { HistoryDayStatus } from "@/domains/WorkoutSession"
import { useStyles } from "@/themes"
import { dateUtils } from "@/utils"
import { DAY_NUMBER_MAX_FONT_SCALE, HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"
import { Calendar } from "./types"

const STATUS_LABELS: Record<HistoryDayStatus, string> = {
	complete: "treino completo",
	incomplete: "treino incompleto",
	missed: "treino não feito",
	unplanned: "sem treino marcado",
}

export const CalendarDay = ({
	date,
	status,
	isToday,
	isSelected,
	isDisabled,
	isFirstWeek,
	onPress,
}: Calendar.DayProps) => {
	const styles = useStyles(stylesTheme)
	const dayKey = dateUtils.getDayKey(date)

	const accessibilityLabel = [
		isToday && "hoje",
		`${date.getDate()} de ${dateUtils.getMonthName(date).toLowerCase()}`,
		status && STATUS_LABELS[status],
	]
		.filter(Boolean)
		.join(", ")

	return (
		<Pressable.Root
			onPress={() => onPress(date)}
			disabled={isDisabled}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ selected: isSelected }}
			style={[styles.day, isFirstWeek && styles.firstWeekDay]}
			testID={HISTORY_SCREEN_TEST_IDS.DAY({ date: dayKey })}>
			<View
				style={[
					styles.dayNumber,
					isSelected && styles.selectedDayNumber,
					isToday && styles.todayNumber,
				]}>
				<Text
					variant="body-large-regular"
					maxFontSizeMultiplier={DAY_NUMBER_MAX_FONT_SCALE}
					style={[
						isToday && styles.todayText,
						isDisabled && styles.disabledDayText,
					]}>
					{date.getDate()}
				</Text>
			</View>

			{status && status !== "unplanned" && (
				<View
					style={[styles.dot, styles[status]]}
					testID={HISTORY_SCREEN_TEST_IDS.DAY_DOT({ date: dayKey, status })}
				/>
			)}
		</Pressable.Root>
	)
}
