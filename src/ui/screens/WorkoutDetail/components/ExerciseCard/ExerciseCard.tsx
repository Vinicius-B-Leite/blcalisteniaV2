import { useState } from "react"
import { View, Image } from "react-native"
import { useAppTheme } from "@/themes"
import { Text, Pressable, Icon } from "@/components/core"
import { MUSCLES_GROUP_LABELS } from "@/constants"
import { ExerciseCard as ExerciseCardTypes } from "./types"
import { stylesTheme } from "./styles"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../../constants"

const DEFAULT_BANNER = require("@/assets/imgs/exercise-card-bg.webp")

export const ExerciseCard = ({
	id,
	title,
	muscleGroup,
	imageUrl,
	onPress,
	onEditPress,
	onDeletePress,
}: ExerciseCardTypes.Props) => {
	const { theme } = useAppTheme()
	const styles = stylesTheme(theme)

	// Guarda a URL, e não um booleano: a lista reaproveita o card para outros exercícios
	const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)
	const hasImage = !!imageUrl && imageUrl !== failedImageUrl

	const CardContent = (
		<View
			style={styles.container}
			testID={onPress ? undefined : WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM}>
			<View style={styles.contentContainer}>
				<Image
					// A lista recicla o card: sem isso, a imagem do exercício anterior
					// continua até a nova carregar
					key={imageUrl}
					source={hasImage ? { uri: imageUrl } : DEFAULT_BANNER}
					onError={() => setFailedImageUrl(imageUrl ?? null)}
					style={styles.image}
					resizeMode="cover"
					testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_IMAGE({ id })}
				/>
				<View style={styles.textContainer}>
					<Text variant="body-small-bold" style={styles.title}>
						{title}
					</Text>
					<Text
						variant="body-small-reg"
						style={styles.subtitle}
						testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_MUSCLES({ id })}>
						{muscleGroup
							?.map((muscle) => MUSCLES_GROUP_LABELS[muscle])
							.join(" - ")}
					</Text>
				</View>
			</View>
			<View style={styles.actionsContainer}>
				<Pressable.Root
					onPress={onEditPress}
					style={styles.actionButton}
					testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id })}>
					<Icon name="edit" size={20} />
				</Pressable.Root>
				<Pressable.Root
					onPress={onDeletePress}
					style={styles.actionButton}
					testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({
						id,
					})}>
					<Icon name="trash" size={20} variant="error" />
				</Pressable.Root>
			</View>
		</View>
	)

	if (onPress) {
		return (
			<Pressable.Root
				onPress={onPress}
				testID={WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM}>
				{CardContent}
			</Pressable.Root>
		)
	}

	return CardContent
}
