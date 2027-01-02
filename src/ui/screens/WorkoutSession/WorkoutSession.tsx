import { KeyboardAvoidingView } from "react-native"
import { Header, Icon, Pressable, Screen } from "@/components/core"
import { useStyles } from "@/themes"
import {
	EmptyState,
	ExercisePager,
	ExerciseSwitcher,
	ExitConfirmationModal,
	FinishSessionModal,
	KeyboardBar,
	LoadingState,
	PendingSetsModal,
	RestPanel,
	SessionTimer,
	SuggestedRepsModal,
	UndoSkipBar,
} from "./components"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useWorkoutSession } from "./useWorkoutSession"

export const WorkoutSession = () => {
	const styles = useStyles(stylesTheme)
	const { state, actions, refs } = useWorkoutSession()

	if (state.isLoading) return <LoadingState />
	if (!state.workout) return null
	if (!state.hasExercises) return <EmptyState workoutTitle={state.workout.title} />

	return (
		<Screen>
			<Header.Root>
				<Header.GoBack>
					<Pressable.Root
						testID={WORKOUT_SESSION_SCREEN_TEST_IDS.GO_BACK_BUTTON}
						hitSlop={12}
						onPress={actions.handleGoBack}>
						<Icon name="leftArrow" size={24} />
					</Pressable.Root>
				</Header.GoBack>
				<Header.HorizontalCenterTitle
					maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
					testID={WORKOUT_SESSION_SCREEN_TEST_IDS.WORKOUT_TITLE}>
					{state.workout.title}
				</Header.HorizontalCenterTitle>
			</Header.Root>

			<KeyboardAvoidingView behavior="padding" style={styles.content}>
				{!(state.isCompact && state.isTyping) && (
					<SessionTimer startDate={state.startDate} />
				)}

				<ExercisePager
					pagerRef={refs.pagerRef}
					initialOffset={state.pagerInitialOffset}
					exercises={state.exercises}
					pageWidth={state.pageWidth}
					setsProgress={state.setsProgress}
					suggestedReps={state.suggestedReps}
					typingSetId={state.typingSetId}
					isResting={state.isResting}
					isCompact={state.isCompact}
					onToggleSet={actions.handleToggleSet}
					onChangeReps={actions.handleChangeReps}
					onRepsFocus={actions.handleRepsFocus}
					onRepsBlur={actions.handleRepsBlur}
					onRepsSubmit={actions.handleConfirmReps}
					onOpenSuggestedReps={actions.handleOpenSuggestedRepsModal}
					onScroll={actions.handlePagerScroll}
					onScrollBeginDrag={actions.handlePagerScrollBeginDrag}
					onScrollEnd={actions.handlePagerScrollEnd}
				/>

				{state.isTyping ? (
					<KeyboardBar
						restTime={state.isResting ? state.restTime : undefined}
						onDone={actions.handleConfirmReps}
					/>
				) : (
					<>
						{state.isResting && (
							<RestPanel
								restTime={state.restTime}
								isCompact={state.isCompact}
								onAddSeconds={actions.handleAddRestSeconds}
								onSkip={actions.handleSkipRest}
							/>
						)}
						{state.canUndoSkip && (
							<UndoSkipBar onUndo={actions.handleUndoSkipRest} />
						)}
						{!state.isResting && (
							<ExerciseSwitcher
								activeIndex={state.activeExerciseIndex}
								exerciseCount={state.exercises.length}
								onPrevious={actions.handlePreviousExercise}
								onNext={actions.handleNextExercise}
							/>
						)}
					</>
				)}
			</KeyboardAvoidingView>

			<ExitConfirmationModal
				visible={state.isExitModalVisible}
				doneSetsCount={state.doneSetsCount}
				isSaving={state.isSaving}
				onClose={actions.handleCloseModal}
				onConfirm={actions.handleSaveAndExit}
			/>

			<FinishSessionModal
				visible={state.isFinishModalVisible}
				isSaving={state.isSaving}
				hasSaveFailed={state.hasSaveFailed}
				onClose={actions.handleCloseModal}
				onFinish={actions.handleFinish}
				onFinishWithoutSaving={actions.handleFinishWithoutSaving}
			/>

			<PendingSetsModal
				visible={state.isPendingSetsModalVisible}
				pendingSetsCount={state.pendingSetsCount}
				onClose={actions.handleClosePendingSetsModal}
				onGoToPendingSet={actions.handleGoToPendingSet}
			/>

			<SuggestedRepsModal
				visible={state.isSuggestedRepsModalVisible}
				onClose={actions.handleCloseSuggestedRepsModal}
			/>
		</Screen>
	)
}
