import { View } from "react-native"
import { Pressable, Text } from "@/components/core"
import { HistoryDayModel, HistoryDayStatus } from "@/domains/WorkoutSession"
import { useStyles } from "@/themes"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { SessionCard } from "../SessionCard"
import { stylesTheme } from "./styles"

type DaySummaryProps = {
	day: HistoryDayModel
	isToday: boolean
	onChooseWorkoutPress: () => void
}

const PAST_MESSAGES: Record<HistoryDayStatus, string> = {
	complete: "Parabéns! Você completou o treino nesse dia.",
	incomplete: "Você não completou o treino nesse dia.",
	missed: "Você não treinou nesse dia.",
	unplanned: "Nenhum treino marcado para esse dia.",
}

const TODAY_MESSAGES: Record<HistoryDayStatus, string> = {
	complete: "Parabéns! Você completou o treino de hoje.",
	incomplete: "Você ainda não completou o treino de hoje.",
	missed: "Você ainda não começou o treino de hoje.",
	unplanned: "Nenhum treino marcado para hoje.",
}

export const DaySummary = ({ day, isToday, onChooseWorkoutPress }: DaySummaryProps) => {
	const styles = useStyles(stylesTheme)
	const { status, sessions } = day

	return (
		<View style={styles.container}>
			<Text
				variant="body-large-bold"
				style={styles.message}
				testID={HISTORY_SCREEN_TEST_IDS.DAY_MESSAGE}>
				{(isToday ? TODAY_MESSAGES : PAST_MESSAGES)[status]}
			</Text>

			{sessions.map((session) => (
				<SessionCard key={session.id} session={session} />
			))}

			{isToday && sessions.length === 0 && (
				<Pressable.Root
					onPress={onChooseWorkoutPress}
					accessibilityRole="button"
					style={styles.chooseWorkoutButton}
					testID={HISTORY_SCREEN_TEST_IDS.CHOOSE_WORKOUT_BUTTON}>
					<Text variant="body-large-bold" style={styles.chooseWorkoutText}>
						Escolher treino
					</Text>
				</Pressable.Root>
			)}
		</View>
	)
}
