import { View } from "react-native"
import { Text, Icon } from "@/components/core"
import { useAppTheme } from "@/themes"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"

type HeaderProps = {
	onNotificationsPress: () => void
}

export const Header = ({ onNotificationsPress }: HeaderProps) => {
	const { theme } = useAppTheme()
	const styles = stylesTheme(theme)

	return (
		<View style={styles.row} testID={HOME_SCREEN_TEST_IDS.HEADER}>
			<View style={styles.textContainer}>
				<Text variant="title-large-bold">Olá!</Text>
				<Text variant="title-small-reg">Vamos treinar hoje?</Text>
			</View>

			<Icon
				onPress={onNotificationsPress}
				pressableStyle={styles.bellButton}
				name="notification"
				size={26}
			/>
		</View>
	)
}
