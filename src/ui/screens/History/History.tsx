import { ScrollView } from "react-native"
import { Header, Screen, Skeleton } from "@/components/core"
import { useStyles } from "@/themes"
import { Calendar, DaySummary, LoadError, MonthPickerModal } from "./components"
import { HISTORY_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useHistory } from "./useHistory"

export const History = () => {
	const { states, actions } = useHistory()
	const styles = useStyles(() => stylesTheme(states.insets))

	return (
		<Screen style={styles.screen}>
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle>Histórico</Header.HorizontalCenterTitle>
			</Header.Root>

			<ScrollView
				showsVerticalScrollIndicator={false}
				style={styles.scroll}
				contentContainerStyle={styles.scrollContent}>
				<Calendar
					months={states.months}
					today={states.today}
					firstDate={states.firstDate}
					selectedDate={states.selectedDate}
					onDateChange={actions.selectDate}
					onMonthChange={actions.selectMonth}
					onMonthNamePress={actions.openMonthPicker}
				/>

				{states.isLoading && (
					<Skeleton
						style={styles.skeleton}
						testID={HISTORY_SCREEN_TEST_IDS.LOADING_STATE}
					/>
				)}

				{states.hasLoadFailed && (
					<LoadError onTryAgainPress={actions.handleTryAgain} />
				)}

				{states.day && (
					<DaySummary
						day={states.day}
						isToday={states.isToday}
						onChooseWorkoutPress={actions.handleChooseWorkout}
					/>
				)}
			</ScrollView>

			<MonthPickerModal
				visible={states.isMonthPickerVisible}
				months={states.months}
				selectedDate={states.selectedDate}
				onMonthPress={actions.handleMonthPick}
				onClose={actions.closeMonthPicker}
			/>
		</Screen>
	)
}
