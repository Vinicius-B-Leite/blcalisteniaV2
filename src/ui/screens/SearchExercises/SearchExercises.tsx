import { View, ScrollView, ActivityIndicator } from "react-native"
import { Screen, Header, Button, List, Skeleton, Text } from "@/components/core"
import { spacings, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { useSearchExercises } from "./useSearchExercises"
import {
	SearchBar,
	CategoryFilter,
	ExerciseCard,
	CreateExerciseModal,
} from "./components"
import { DeleteExerciseModal } from "./components/ExerciseCard/components/DeleteExerciseModal"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "./constants"

// Sem imagem. Com imagem são 68, mas entre dois valores é melhor informar o menor
const ESTIMATED_CARD_HEIGHT = 56

export const SearchExercises = () => {
	const { states, actions, form } = useSearchExercises()
	const styles = useStyles(stylesTheme)

	return (
		<Screen>
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle>
					Buscar exercícios
				</Header.HorizontalCenterTitle>
			</Header.Root>

			{states.isLoading ? (
				<ScrollView
					testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_STATE}
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}>
					{Array.from({ length: 6 }, (_, index) => (
						<Skeleton key={index} style={styles.loadingItem} />
					))}
				</ScrollView>
			) : (
				<List
					testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_LIST}
					data={states.exercises}
					extraData={states.cardsExtraData}
					estimatedItemSize={ESTIMATED_CARD_HEIGHT}
					gap={spacings.gap[8]}
					ListHeaderComponentStyle={styles.listHeader}
					ListHeaderComponent={
						<>
							<SearchBar control={form.control} />
							<CategoryFilter
								selectedCategory={states.selectedMuscleGroup}
								onSelectCategory={actions.handleMuscleGroupSelect}
								onlyCustom={states.onlyCustom}
								onToggleOnlyCustom={actions.toggleOnlyCustom}
							/>
						</>
					}
					renderItem={({ item }) => (
						<ExerciseCard
							id={item.id}
							name={item.name}
							musclesGroups={item.musclesGroups}
							bannerUrl={item.bannerUrl}
							isSelected={states.selectedExercise?.id === item.id}
							isInWorkout={states.isExerciseInWorkout(item)}
							onAdd={() => actions.handleToggleExercise(item)}
							isCustom={states.isCustomExercise(item)}
							onEdit={
								states.isCustomExercise(item)
									? () => actions.handleOpenEditModal(item)
									: undefined
							}
							onDelete={
								states.isCustomExercise(item)
									? () => actions.handleOpenDeleteModal(item)
									: undefined
							}
						/>
					)}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					onEndReached={actions.onEndReached}
					ListEmptyComponent={
						states.hasActiveFilter ? (
							<View
								style={styles.emptyContainer}
								testID={
									SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_NOT_FOUND
								}>
								<Text variant="body-small-bold">
									Exercício não encontrado
								</Text>
							</View>
						) : null
					}
					ListFooterComponent={
						states.isFetchingNextPage ? (
							<ActivityIndicator
								style={styles.nextPageLoader}
								testID={
									SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_NEXT_PAGE
								}
							/>
						) : null
					}
				/>
			)}
			<View style={styles.addButtonContainer}>
				<Button.Root
					disabled={states.selectedExercise === null}
					variant="primary"
					onPress={actions.handleAddExercises}
					testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON}>
					<Button.Content>Adicionar exercício</Button.Content>
				</Button.Root>

				<Button.Root
					variant="ghost"
					onPress={actions.handleOpenCreateModal}
					testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.CREATE_EXERCISE_BUTTON}>
					<Button.Content>Criar novo exercício</Button.Content>
				</Button.Root>
			</View>

			<CreateExerciseModal
				visible={states.isCreateModalVisible}
				onClose={actions.handleCloseModal}
				initialValues={
					states.editingExercise ? states.editingExercise : undefined
				}
			/>

			<DeleteExerciseModal
				visible={states.selectedExerciseToDelete !== null}
				exerciseName={states.selectedExerciseToDelete?.name ?? null}
				workoutTitles={states.workoutTitlesToDeleteFrom}
				isLoadingWorkouts={states.isLoadingWorkoutsToDeleteFrom}
				hasWorkoutsError={states.hasWorkoutsToDeleteFromError}
				onClose={actions.handleCloseDeleteModal}
				onConfirm={actions.handleConfirmDelete}
				isLoading={states.isDeletingExercise}
			/>
		</Screen>
	)
}
