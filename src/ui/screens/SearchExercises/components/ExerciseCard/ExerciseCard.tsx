import { View, Image, Animated } from "react-native"
import { useAppTheme, useStyles } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { stylesTheme } from "./styles"
import { ExerciseCard as ExerciseCardTypes } from "./types"
import { Text, Icon, Pressable, Skeleton } from "@/components/core"
import { useExerciseCard } from "./useExerciseCard"
import { MUSCLES_GROUP_LABELS } from "@/constants"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "../../constants"

export function ExerciseCard({
	id,
	name,
	musclesGroups,
	bannerUrl,
	onAdd,
	isSelected = false,
	isInWorkout = false,
	isCustom = false,
	onEdit,
	onDelete,
}: ExerciseCardTypes.Props) {
	const styles = useStyles(stylesTheme)
	const { fontScale } = useAppTheme()
	const { states } = useExerciseCard({ id, isSelected, bannerUrl })

	const musclesGroupsLabels = musclesGroups
		?.map((muscle) => MUSCLES_GROUP_LABELS[muscle].toLowerCase())
		?.join(", ")

	if (states.isBannerLoading) {
		return <Skeleton style={styles.loadingItem} />
	}

	return (
		<View
			style={styles.container}
			testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM}>
			<View style={styles.content}>
				{/* TODO: MELHORAR ISSO AQUI DPS, TLVZ EM CASO DE ERRO USAR IMAGEM DEFAULT */}
				{bannerUrl && states.hasBanner && (
					<Image
						// Sem isso, o card reciclado mostra a imagem do exercício anterior até a
						// nova carregar
						key={bannerUrl}
						testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IMAGE({
							id,
						})}
						source={{ uri: bannerUrl }}
						style={styles.image}
						resizeMode="cover"
					/>
				)}
				<View
					style={styles.textContainer}
					accessible={isInWorkout}
					accessibilityLabel={
						isInWorkout ? `${name}, já está no treino` : undefined
					}
					testID={
						isInWorkout
							? SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IN_WORKOUT({
									id,
								})
							: undefined
					}>
					<Text
						variant="body-small-bold"
						numberOfLines={growLines(1, fontScale)}
						style={isInWorkout && styles.inWorkoutText}
						testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_NAME({
							id,
						})}>
						{name}
					</Text>
					<Text
						variant="body-small-reg"
						numberOfLines={growLines(1, fontScale)}
						style={isInWorkout && styles.inWorkoutText}
						testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_MUSCLES({
							id,
						})}>
						{isInWorkout ? "Já está no treino" : musclesGroupsLabels}
					</Text>
				</View>
			</View>
			<View style={styles.actionsContainer}>
				{isCustom && (
					<>
						<Pressable.Root
							onPress={onDelete}
							style={styles.iconButton}
							testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON(
								{ id },
							)}>
							<Icon name="trash" size={20} variant="error" />
						</Pressable.Root>

						{onEdit && (
							<Pressable.Root
								onPress={onEdit}
								style={styles.iconButton}
								testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON(
									{
										id,
									},
								)}>
								<Icon name="edit" size={20} variant="default" />
							</Pressable.Root>
						)}
					</>
				)}
				{isInWorkout ? (
					<View style={[styles.iconButton, styles.inWorkoutIcon]}>
						<Icon name="check" size={20} variant="secondary" />
					</View>
				) : (
					<Pressable.Root
						onPress={onAdd}
						testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({
							id,
						})}>
						<Animated.View
							style={[
								styles.iconButton,
								{
									backgroundColor: states.backgroundColor,
									transform: [{ rotate: states.rotation }],
								},
							]}>
							<Icon
								name={"plus"}
								size={20}
								variant={isSelected ? "brand" : "default"}
							/>
						</Animated.View>
					</Pressable.Root>
				)}
			</View>
		</View>
	)
}
