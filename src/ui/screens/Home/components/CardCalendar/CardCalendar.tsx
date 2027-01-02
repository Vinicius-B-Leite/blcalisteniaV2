import { ScrollView, View } from "react-native"
import { useStyles } from "@/themes"
import { Skeleton, Text } from "@/components/core"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { CardOption } from "./CardOption"
import { styleTheme } from "./styles"
import { useCardCalendar } from "./useCardCalendar"
import { useCenteredDay } from "./useCenteredDay"

export const CardCalendar = () => {
	const { states } = useCardCalendar()
	const styles = useStyles(styleTheme)
	const centeredDay = useCenteredDay(
		states.weekDays.findIndex(({ isToday }) => isToday),
	)

	if (states.isLoading) {
		return (
			<Skeleton
				style={styles.skeleton}
				testID={HOME_SCREEN_TEST_IDS.TODAY_CARD_LOADING}
			/>
		)
	}

	return (
		<View
			style={styles.container}
			testID={HOME_SCREEN_TEST_IDS.TODAY_CARD({ status: states.status })}>
			<View>
				<Text variant="title-small-bold">Essa semana</Text>
				<ScrollView
					ref={centeredDay.refs.listRef}
					horizontal
					showsHorizontalScrollIndicator={false}
					onLayout={centeredDay.actions.handleListLayout}
					onContentSizeChange={centeredDay.actions.handleContentSizeChange}
					testID={HOME_SCREEN_TEST_IDS.WEEK_DAYS}
					contentContainerStyle={[
						styles.weekDaysContainer,
						{ minWidth: centeredDay.states.contentMinWidth },
					]}>
					{states.weekDays.map(({ name, number, isToday }, index) => (
						<View
							key={name}
							onLayout={(event) =>
								centeredDay.actions.handleDayLayout(index, event)
							}
							testID={
								isToday
									? HOME_SCREEN_TEST_IDS.CURRENT_WEEK_DAY
									: undefined
							}
							style={[
								styles.weekDayItemContainer,
								isToday && styles.weekDayItemContainerActive,
							]}>
							<Text
								variant="title-small-bold"
								style={isToday && styles.weekDayNameActive}>
								{name}
							</Text>
							<View style={styles.weekDayItemNumber}>
								<Text
									variant="title-small-bold"
									testID={HOME_SCREEN_TEST_IDS.WEEK_DAY_NUMBER}>
									{number}
								</Text>
							</View>
						</View>
					))}
				</ScrollView>
			</View>
			<View style={styles.optionsContainer}>
				{states.options.map((option) => (
					<CardOption key={option.id} {...option} />
				))}
			</View>
		</View>
	)
}
