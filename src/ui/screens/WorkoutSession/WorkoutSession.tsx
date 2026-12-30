import { useState } from "react"
import { Keyboard, KeyboardAvoidingView, View } from "react-native"
import { Header, Icon, Pressable, Screen, Text } from "@/components/core"
import { useAppPreventGoBack } from "@/hooks"
import { useStyles } from "@/themes"
import {
	EmptyState,
	ExercisePager,
	ExerciseSwitcher,
	ExitConfirmationModal,
	KeyboardBar,
	LoadingState,
	PendingSetsModal,
	RestPanel,
	UndoSkipBar,
} from "./components"
import { MAX_FONT_SCALE, WORKOUT_SESSION_SCREEN_TEST_IDS } from "./constants"
import { stylesTheme } from "./styles"
import { useWorkoutSession } from "./useWorkoutSession"

export const WorkoutSession = () => {
	const styles = useStyles(stylesTheme)
	const { state, actions, refs } = useWorkoutSession()

	const [isExitModalVisible, setIsExitModalVisible] = useState(false)

	const openExitModal = () => {
		// O modal abre no rodapé, onde o teclado cobriria os botões
		Keyboard.dismiss()
		setIsExitModalVisible(true)
	}

	const { confirmGoBack } = useAppPreventGoBack({ onPrevented: openExitModal })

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
						onPress={openExitModal}>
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
					<View
						style={styles.sessionTimer}
						testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SESSION_TIMER}>
						<Text
							maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
							style={styles.sessionTimerLabel}
							variant="title-small-bold">
							Tempo total de treino:
						</Text>
						<Text
							maxFontSizeMultiplier={MAX_FONT_SCALE.controls}
							style={styles.sessionTimerValue}
							variant="body-small-reg">
							00:48
						</Text>
					</View>
				)}

				<ExercisePager
					pagerRef={refs.pagerRef}
					exercises={state.exercises}
					pageWidth={state.pageWidth}
					setsProgress={state.setsProgress}
					typingSetId={state.typingSetId}
					isResting={state.isResting}
					isCompact={state.isCompact}
					onToggleSet={actions.handleToggleSet}
					onChangeReps={actions.handleChangeReps}
					onRepsFocus={actions.handleRepsFocus}
					onRepsBlur={actions.handleRepsBlur}
					onRepsSubmit={actions.handleConfirmReps}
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
				visible={isExitModalVisible}
				onClose={() => setIsExitModalVisible(false)}
				onConfirm={confirmGoBack}
			/>

			{/* O iOS não abre dois modais ao mesmo tempo: espera o de saída fechar */}
			<PendingSetsModal
				visible={state.isPendingSetsModalVisible && !isExitModalVisible}
				pendingSetsCount={state.pendingSetsCount}
				onClose={actions.handleClosePendingSetsModal}
				onGoToPendingSet={actions.handleGoToPendingSet}
			/>
		</Screen>
	)
}
