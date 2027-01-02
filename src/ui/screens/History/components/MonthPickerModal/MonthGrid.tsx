import { View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { dateUtils } from "@/utils"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"
import { MonthPickerModal } from "./types"
import { useMonthGrid } from "./useMonthGrid"

export const MonthGrid = ({
	months,
	selectedDate,
	onMonthPress,
}: MonthPickerModal.GridProps) => {
	const styles = useStyles(stylesTheme)
	const { states, actions } = useMonthGrid({ months, selectedDate })
	const { isPreviousYearDisabled, isNextYearDisabled } = states

	return (
		<>
			<View style={styles.year}>
				<Pressable.Root
					onPress={actions.handlePreviousYear}
					disabled={isPreviousYearDisabled}
					accessibilityRole="button"
					accessibilityLabel="Ano anterior"
					style={styles.yearButton}
					testID={HISTORY_SCREEN_TEST_IDS.MONTH_PICKER_PREVIOUS_YEAR_BUTTON}>
					<Icon
						name="leftArrow"
						size={20}
						variant={isPreviousYearDisabled ? "secondary" : "default"}
					/>
				</Pressable.Root>

				<Text
					variant="body-large-bold"
					testID={HISTORY_SCREEN_TEST_IDS.MONTH_PICKER_YEAR}>
					{states.year}
				</Text>

				<Pressable.Root
					onPress={actions.handleNextYear}
					disabled={isNextYearDisabled}
					accessibilityRole="button"
					accessibilityLabel="Próximo ano"
					style={styles.yearButton}
					testID={HISTORY_SCREEN_TEST_IDS.MONTH_PICKER_NEXT_YEAR_BUTTON}>
					<View style={styles.nextYearIcon}>
						<Icon
							name="leftArrow"
							size={20}
							variant={isNextYearDisabled ? "secondary" : "default"}
						/>
					</View>
				</Pressable.Root>
			</View>

			<View style={styles.months}>
				{states.options.map(({ month, isSelected, isDisabled }) => (
					<Pressable.Root
						key={month.getMonth()}
						onPress={() => onMonthPress(month)}
						disabled={isDisabled}
						accessibilityRole="button"
						accessibilityState={{ selected: isSelected }}
						style={[
							styles.month,
							isDisabled && styles.disabledMonth,
							isSelected && styles.selectedMonth,
						]}
						testID={HISTORY_SCREEN_TEST_IDS.MONTH_PICKER_MONTH({
							month: dateUtils.getMonthKey(month),
						})}>
						<Text
							variant="body-large-regular"
							style={[
								isDisabled && styles.disabledMonthText,
								isSelected && styles.selectedMonthText,
							]}>
							{dateUtils.getMonthName(month)}
						</Text>
					</Pressable.Root>
				))}
			</View>
		</>
	)
}
