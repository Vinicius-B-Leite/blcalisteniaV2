import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Button, Pressable, Text } from "@/components/core"
import { spacings, useAppTheme } from "@/themes"
import { stylesTheme } from "./styles"
import { RestPanelProps } from "./types"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

export const RestPanel = ({
	restTime,
	isCompact,
	onAddSeconds,
	onSkip,
}: RestPanelProps) => {
	const { theme } = useAppTheme()
	const { bottom } = useSafeAreaInsets()
	// Mesma margem inferior do Screen, para o painel encostar no fim da tela
	const styles = stylesTheme(theme, Math.max(bottom, spacings.padding[20]))

	return (
		<View
			style={[styles.container, isCompact && styles.containerCompact]}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.REST_PANEL}>
			{!isCompact && (
				<Text
					variant="body-small-reg"
					maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
					style={styles.label}>
					Descanso
				</Text>
			)}
			<Text
				variant={isCompact ? "display-small-bold" : "display-large-bold"}
				numberOfLines={1}
				maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
				style={styles.time}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.REST_TIMER_VALUE}>
				{restTime}
			</Text>

			<View style={[styles.actions, isCompact && styles.actionsCompact]}>
				<Pressable.Root
					onPress={onAddSeconds}
					accessibilityRole="button"
					accessibilityLabel="Somar 10 segundos"
					style={styles.addButton}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.ADD_REST_SECONDS_BUTTON}>
					<Text
						variant="body-small-bold"
						maxFontSizeMultiplier={MAX_FONT_SCALE.controls}>
						+10
					</Text>
				</Pressable.Root>
				<Button.Root
					variant="ghost"
					onPress={onSkip}
					style={styles.skipButton}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SKIP_REST_BUTTON}>
					<Text
						variant="title-small-bold"
						maxFontSizeMultiplier={MAX_FONT_SCALE.controls}>
						Pular descanso
					</Text>
				</Button.Root>
			</View>
		</View>
	)
}
