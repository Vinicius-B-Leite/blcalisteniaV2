import { View } from "react-native"
import { Icon, Pressable, Text } from "@/components/core"
import { useStyles } from "@/themes"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { styleTheme } from "./styles"
import { CardCalendar } from "./types"

export const CardOption = ({
	id,
	iconName,
	label,
	onPress,
}: CardCalendar.OptionProps) => {
	const styles = useStyles(styleTheme)
	const testID = HOME_SCREEN_TEST_IDS.TODAY_CARD_OPTION({ id })

	const content = (
		<>
			<View style={styles.optionItemIconContainer}>
				<Icon name={iconName} size={30} />
			</View>

			<Text
				variant="body-small-bold"
				style={styles.optionItemLabel}
				testID={HOME_SCREEN_TEST_IDS.TODAY_CARD_OPTION_LABEL({ id })}>
				{label}
			</Text>
		</>
	)

	// Sem ação, não pode reagir ao toque nem ser anunciado como botão
	if (!onPress) {
		return (
			<View style={styles.optionItemContainer} testID={testID}>
				{content}
			</View>
		)
	}

	return (
		<Pressable.Root
			onPress={onPress}
			accessibilityRole="button"
			style={styles.optionItemContainer}
			testID={testID}>
			{content}
		</Pressable.Root>
	)
}
