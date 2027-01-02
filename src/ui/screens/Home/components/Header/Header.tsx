import { View } from "react-native"
import { Text } from "@/components/core"
import { useAppTheme } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { styles } from "./styles"

type HeaderProps = {
	firstName: string | null // null: a pessoa ainda não informou o nome
}

export const Header = ({ firstName }: HeaderProps) => {
	const { fontScale } = useAppTheme()

	return (
		<View style={styles.container} testID={HOME_SCREEN_TEST_IDS.HEADER}>
			<Text
				variant="title-large-bold"
				numberOfLines={growLines(1, fontScale)}
				testID={HOME_SCREEN_TEST_IDS.GREETING}>
				{firstName ? `Olá, ${firstName}!` : "Olá!"}
			</Text>
			<Text variant="title-small-reg">Vamos treinar hoje?</Text>
		</View>
	)
}
