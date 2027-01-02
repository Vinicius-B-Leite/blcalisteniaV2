import { View } from "react-native"
import { Icon, Text } from "@/components/core"
import { useAppTheme } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { HOME_SCREEN_TEST_IDS } from "../../constants"
import { stylesTheme } from "./styles"

// null: a pessoa ainda não informou o nome
type HeaderProps = {
	firstName: string | null
	initials: string | null
}

export const Header = ({ firstName, initials }: HeaderProps) => {
	const { theme, fontScale } = useAppTheme()
	const styles = stylesTheme(theme)

	return (
		<View style={styles.container} testID={HOME_SCREEN_TEST_IDS.HEADER}>
			{/* Fora do leitor de tela: a saudação já diz o nome */}
			<View
				style={styles.avatar}
				testID={HOME_SCREEN_TEST_IDS.AVATAR}
				accessibilityElementsHidden
				importantForAccessibility="no-hide-descendants">
				{initials ? (
					<Text variant="title-large-bold" style={styles.initials}>
						{initials}
					</Text>
				) : (
					<Icon name="user" size={28} variant="onBrand" />
				)}
			</View>

			<View style={styles.greeting}>
				<Text
					variant="title-large-bold"
					numberOfLines={growLines(1, fontScale)}
					testID={HOME_SCREEN_TEST_IDS.GREETING}>
					{firstName ? `Olá, ${firstName}!` : "Olá!"}
				</Text>
				<Text variant="title-small-reg">Vamos treinar hoje?</Text>
			</View>
		</View>
	)
}
