import { View } from "react-native"
import { Screen, Header, Skeleton } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

const SKELETON_SETS = [1, 2, 3, 4]

export const LoadingState = () => {
	const styles = useStyles(stylesTheme)

	return (
		<Screen testID={WORKOUT_SESSION_SCREEN_TEST_IDS.LOADING_STATE}>
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle>
					Sessão de treino
				</Header.HorizontalCenterTitle>
			</Header.Root>

			<View style={styles.timerRow}>
				<Skeleton width={160} height={16} style={styles.textSkeleton} />
				<Skeleton width={48} height={16} style={styles.textSkeleton} />
			</View>

			<Skeleton height={82} style={styles.exerciseSkeleton} />

			<View style={styles.sets}>
				{SKELETON_SETS.map((set) => (
					<Skeleton key={set} height={66} style={styles.setSkeleton} />
				))}
			</View>

			<Skeleton height={58} rounded />
		</Screen>
	)
}
