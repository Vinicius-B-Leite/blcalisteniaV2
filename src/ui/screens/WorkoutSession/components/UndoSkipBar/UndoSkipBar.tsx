import { View } from "react-native"
import { Button, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

type UndoSkipBarProps = {
	onUndo: () => void
}

export const UndoSkipBar = ({ onUndo }: UndoSkipBarProps) => {
	const styles = useStyles(stylesTheme)

	return (
		<View
			style={styles.container}
			accessibilityLiveRegion="polite"
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.UNDO_SKIP_BAR}>
			<Text variant="body-large-regular">Descanso pulado</Text>
			<Button.Root
				variant="ghost"
				onPress={onUndo}
				style={styles.button}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.UNDO_SKIP_BUTTON}>
				<Text variant="title-small-bold" style={styles.buttonText}>
					Desfazer
				</Text>
			</Button.Root>
		</View>
	)
}
