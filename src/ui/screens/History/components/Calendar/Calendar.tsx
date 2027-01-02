import { ScrollView, View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { dateUtils } from "@/utils"
import { DAY_NUMBER_MAX_FONT_SCALE, HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { CalendarMonth } from "./CalendarMonth"
import { stylesTheme, WEEK_HEIGHT } from "./styles"
import { Calendar as CalendarTypes } from "./types"
import { useCalendarPager } from "./useCalendarPager"

const WEEK_DAYS = ["D", "S", "T", "Q", "Q", "S", "S"]

export const Calendar = ({
	months,
	today,
	firstDate,
	selectedDate,
	onDateChange,
	onMonthChange,
	onMonthNamePress,
}: CalendarTypes.Props) => {
	const styles = useStyles(stylesTheme)
	const { states, actions, refs } = useCalendarPager({
		months,
		selectedDate,
		onDateChange,
		onMonthChange,
	})
	const { activeIndex, pageWidth } = states

	const activeMonth = months[activeIndex]
	const monthName = dateUtils.getMonthName(activeMonth)
	const year = activeMonth.getFullYear()
	// A altura é a do mês aberto: os vizinhos podem ter mais semanas
	const height = dateUtils.getMonthWeeks(activeMonth).length * WEEK_HEIGHT

	return (
		<View>
			<Pressable.Root
				onPress={onMonthNamePress}
				accessibilityRole="button"
				accessibilityLabel={`${monthName} de ${year}, escolher mês e ano`}
				style={styles.monthName}
				testID={HISTORY_SCREEN_TEST_IDS.MONTH_NAME_BUTTON}>
				<Text
					variant="body-large-bold"
					testID={HISTORY_SCREEN_TEST_IDS.MONTH_NAME}>
					{`${monthName} ${year}`}
				</Text>
				<View style={styles.monthNameIcon}>
					<Icon name="leftArrow" size={16} />
				</View>
			</Pressable.Root>

			{/* Fora do leitor de tela: cada dia já anuncia a data inteira */}
			<View
				style={styles.week}
				accessibilityElementsHidden
				importantForAccessibility="no-hide-descendants">
				{WEEK_DAYS.map((weekDay, index) => (
					<Text
						key={index}
						variant="body-small-reg"
						maxFontSizeMultiplier={DAY_NUMBER_MAX_FONT_SCALE}
						style={styles.weekDay}>
						{weekDay}
					</Text>
				))}
			</View>

			<ScrollView
				key={pageWidth}
				ref={refs.pagerRef}
				horizontal
				pagingEnabled
				showsHorizontalScrollIndicator={false}
				scrollEventThrottle={16}
				contentOffset={states.initialOffset}
				onScroll={actions.handleScroll}
				onScrollBeginDrag={actions.handleScrollBeginDrag}
				onMomentumScrollEnd={actions.handleMomentumScrollEnd}
				style={[styles.pager, { height }]}
				contentContainerStyle={{ height }}
				testID={HISTORY_SCREEN_TEST_IDS.CALENDAR_PAGER}>
				{months.map((month, index) =>
					// Só o mês aberto e os vizinhos: desenhar anos de dias deixaria a tela lenta
					Math.abs(index - activeIndex) <= 1 ? (
						<CalendarMonth
							key={month.getTime()}
							month={month}
							today={today}
							firstDate={firstDate}
							selectedDate={index === activeIndex ? selectedDate : null}
							width={pageWidth}
							onDayPress={onDateChange}
						/>
					) : (
						<View key={month.getTime()} style={{ width: pageWidth }} />
					),
				)}
			</ScrollView>
		</View>
	)
}
