import { Icon, Pressable, Text, useModalContext } from "@/components/core"
import { useStyles } from "@/themes"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../../constants"
import { createStyles } from "./styles"

type SearchExercisesButtonProps = {
	disabled: boolean
	onPress: () => void
}

export const SearchExercisesButton = ({
	disabled,
	onPress,
}: SearchExercisesButtonProps) => {
	const styles = useStyles(createStyles)
	const { closeThen } = useModalContext()

	return (
		<Pressable.Root
			disabled={disabled}
			// O modal desce antes de a tela de busca entrar. Juntos, ele sumiria de uma vez
			onPress={() => closeThen(onPress)}
			testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON}
			style={styles.searchButton}>
			<Text variant="body-large-regular" style={styles.searchButtonText}>
				Buscar exercícios
			</Text>
			<Icon name="arrowRightTop" size={20} />
		</Pressable.Root>
	)
}
