import { View } from "react-native"
import { Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { useSessionTimer } from "./useSessionTimer"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

type SessionTimerProps = {
	startDate: Date
}

// Guarda o próprio tempo, para o segundo que passa não renderizar a tela inteira
export const SessionTimer = ({ startDate }: SessionTimerProps) => {
	const styles = useStyles(stylesTheme)
	const { elapsedTime } = useSessionTimer(startDate)

	return (
		<View
			style={styles.container}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SESSION_TIMER}>
			<Text style={styles.label} variant="title-small-bold">
				Tempo total de treino:
			</Text>
			<Text
				style={styles.value}
				variant="body-small-reg"
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SESSION_TIMER_VALUE}>
				{elapsedTime}
			</Text>
		</View>
	)
}
