import {
	act,
	asTestableRepository,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@/tests"
import { WorkoutSession } from "../WorkoutSession"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../constants"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { workoutSessionMocks } from "../__mocks__/workoutSessionMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { usePreventRemove } from "@react-navigation/native"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"
import {
	Alert,
	Dimensions,
	Keyboard,
	TextProps,
	TouchableWithoutFeedback,
} from "react-native"
import { ExpoConfig } from "expo/config"
import { AndroidConfig } from "expo/config-plugins"
import appConfig from "../../../../../app.json"

// Overrides the global expo-router mock (jest.setup.ts) so this suite can also
// stub `useLocalSearchParams`.
jest.mock("expo-router", () => ({
	...jest.requireActual("expo-router"),
	useRouter: jest.fn(),
	useLocalSearchParams: jest.fn(),
}))

// usePreventRemove needs a real NavigationContainer, which customRender doesn't
// provide — stub it so the callback can be triggered manually in tests to
// simulate a native back event (hardware back, swipe gesture, header back).
jest.mock("@react-navigation/native", () => ({
	...jest.requireActual("@react-navigation/native"),
	usePreventRemove: jest.fn(),
}))

const IDS = WORKOUT_SESSION_SCREEN_TEST_IDS
const [pushUp, benchPress, squat] = workoutSessionMocks.exercisesWithSets
const { singleSetExercise, multiMuscleExercise } = workoutSessionMocks

const mockPush = jest.fn()
const mockBack = jest.fn()

jest.mocked(useRouter).mockReturnValue({
	push: mockPush,
	back: mockBack,
} as unknown as Router)

jest.mocked(useLocalSearchParams).mockReturnValue({
	workoutId: workoutSessionMocks.workout.id,
})

describe("Workout Session Screen (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			back: mockBack,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({
			workoutId: workoutSessionMocks.workout.id,
		})
		await asTestableRepository(WorkoutRepo).seed([workoutSessionMocks.workout])
	})

	// 1 — Loading state ao iniciar
	it("should show loading state on start", () => {
		render(<WorkoutSession />)
		expect(
			screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.LOADING_STATE),
		).toBeTruthy()
	})

	// 2 — Empty state quando o treino não tem exercícios
	it("should show empty state when workout has no exercises", async () => {
		render(<WorkoutSession />)

		expect(
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EMPTY_STATE),
		).toBeTruthy()
		expect(
			screen.queryByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER),
		).toBeFalsy()
	})

	describe("exercise pages", () => {
		it("should render one page per exercise with its name and sets", async () => {
			await seedAndRender([pushUp, benchPress])

			expect(getPage(pushUp).getByTestId(IDS.EXERCISE_NAME).props.children).toBe(
				"Flexão de braço",
			)
			expect(getPage(pushUp).queryAllByTestId(IDS.SET_ITEM).length).toBe(3)
			expect(getPage(benchPress).getByTestId(IDS.EXERCISE_NAME).props.children).toBe(
				"Supino",
			)
			expect(getPage(benchPress).queryAllByTestId(IDS.SET_ITEM).length).toBe(2)
		})

		it("should render a single translated muscle group", async () => {
			await seedAndRender([pushUp])

			expect(screen.getByTestId(IDS.MUSCLE_GROUP).props.children).toBe("Peitoral")
		})

		it("should render multiple translated muscle groups separated by comma", async () => {
			await seedAndRender([multiMuscleExercise])

			expect(screen.getByTestId(IDS.MUSCLE_GROUP).props.children).toBe(
				"Peitoral, Tríceps",
			)
		})

		it("should render the planned reps of each set as goal and as input placeholder", async () => {
			await seedAndRender([pushUp])

			const goals = screen.getAllByTestId(IDS.SET_ITEM_REPS)
			expect(goals[0].props.children).toContain(12)
			expect(goals[1].props.children).toContain(8)
			expect(getInput("set-1").props.placeholder).toBe("12")
			expect(getInput("set-1").props.value).toBe("")
		})
	})

	describe("exercise navigation", () => {
		it("should disable previous on the first exercise and next on the last one", async () => {
			await seedAndRender([pushUp, benchPress])

			expectPosition("1 de 2")
			expectDisabled(IDS.PREVIOUS_EXERCISE_BUTTON, true)
			expectDisabled(IDS.NEXT_EXERCISE_BUTTON, false)

			press(IDS.NEXT_EXERCISE_BUTTON)

			expectPosition("2 de 2")
			expectDisabled(IDS.PREVIOUS_EXERCISE_BUTTON, false)
			expectDisabled(IDS.NEXT_EXERCISE_BUTTON, true)

			press(IDS.PREVIOUS_EXERCISE_BUTTON)

			expectPosition("1 de 2")
		})

		it("should follow the swipe when the pager is scrolled", async () => {
			await seedAndRender([pushUp, benchPress, squat])

			swipeToPage(2)

			expectPosition("3 de 3")
		})

		it("should not jump back to the pages crossed by a scroll started from the buttons", async () => {
			await seedAndRender([pushUp, benchPress, squat])

			press(IDS.NEXT_EXERCISE_BUTTON)
			scrollPagerTo(0.2) // primeiros quadros da animação, ainda na página anterior

			expectPosition("2 de 3")
		})

		it("should keep the progress of an exercise when navigating away and back", async () => {
			await seedAndRender([pushUp, benchPress])

			fireEvent.changeText(getInput("set-1"), "9")
			press(IDS.NEXT_EXERCISE_BUTTON)
			press(IDS.PREVIOUS_EXERCISE_BUTTON)

			expect(getInput("set-1").props.value).toBe("9")
		})
	})

	describe("screen orientation", () => {
		it("should lock the app in portrait on Android", () => {
			const mainActivity = { $: { "android:name": ".MainActivity" } }
			const manifest = {
				manifest: { $: {}, application: [{ $: {}, activity: [mainActivity] }] },
			} as unknown as AndroidConfig.Manifest.AndroidManifest

			// O mesmo passo que o Expo usa para gerar o AndroidManifest.xml
			AndroidConfig.Orientation.setAndroidOrientation(
				appConfig.expo as Pick<ExpoConfig, "orientation">,
				manifest,
			)

			expect(mainActivity.$).toHaveProperty(
				["android:screenOrientation"],
				"portrait",
			)
		})

		it("should lock the app in portrait, including on iPad", () => {
			const { orientation, ios } = appConfig.expo

			expect(orientation).toBe("portrait")
			expect(ios.requireFullScreen).toBe(true)
			expect(ios.infoPlist["UISupportedInterfaceOrientations~ipad"]).toEqual([
				"UIInterfaceOrientationPortrait",
				"UIInterfaceOrientationPortraitUpsideDown",
			])
		})
	})

	describe("large system font", () => {
		it("should limit the texts around the sets, so nothing is pushed off the screen", async () => {
			await seedAndRender([pushUp, benchPress])

			expectFontScaleLimit(IDS.WORKOUT_TITLE, 1.3)
			expectFontScaleLimit(IDS.SESSION_TIMER, 1.3)
			expectFontScaleLimit(IDS.EXERCISE_SWITCHER, 1.3)
		})

		it("should limit the texts of the bars that replace the exercise switcher", async () => {
			await seedAndRender([pushUp])

			toggleSet("set-1")
			expectFontScaleLimit(IDS.REST_PANEL, 1.3)

			fireEvent(getInput("set-2"), "focus")
			expectFontScaleLimit(IDS.KEYBOARD_BAR, 1.3)
			fireEvent(getInput("set-2"), "blur")

			press(IDS.SKIP_REST_BUTTON)
			expectFontScaleLimit(IDS.UNDO_SKIP_BAR, 1.3)
		})

		it("should let the exercise and its sets grow up to twice the size", async () => {
			await seedAndRender([singleSetExercise])

			expectFontScaleLimit(IDS.EXERCISE_PAGE({ id: singleSetExercise.id }), 2)
			expectFontScaleLimit(IDS.SET_ITEM, 2)
			expect(getInput("set-single-1").props.maxFontSizeMultiplier).toBe(2)
		})
	})

	describe("performed reps", () => {
		it("should keep only digits in the reps input", async () => {
			await seedAndRender([pushUp])

			fireEvent.changeText(getInput("set-1"), "1a.0")

			expect(getInput("set-1").props.value).toBe("10")
		})

		it("should assume the planned reps when completing a set without typing", async () => {
			await seedAndRender([pushUp])

			toggleSet("set-1")

			expect(getInput("set-1").props.value).toBe("12")
		})

		it("should keep the typed reps when completing the set", async () => {
			await seedAndRender([pushUp])

			fireEvent.changeText(getInput("set-1"), "11")
			toggleSet("set-1")

			expect(getInput("set-1").props.value).toBe("11")
		})

		it("should swap the exercise switcher for the keyboard bar while typing", async () => {
			await seedAndRender([pushUp])
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()

			fireEvent(getInput("set-1"), "focus")

			expect(screen.getByTestId(IDS.KEYBOARD_BAR)).toBeTruthy()
			expect(screen.queryByTestId(IDS.EXERCISE_SWITCHER)).toBeFalsy()

			fireEvent(getInput("set-1"), "blur")

			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expect(screen.getByTestId(IDS.EXERCISE_SWITCHER)).toBeTruthy()
		})

		it("should move the rest countdown to the keyboard bar while typing", async () => {
			await seedAndRender([pushUp]) // rest: 60
			toggleSet("set-1")

			fireEvent(getInput("set-2"), "focus")

			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			expect(screen.getByTestId(IDS.KEYBOARD_BAR_REST).props.children).toBe(
				"Descanso 01:00",
			)
		})
	})

	describe("keyboard", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
			mockKeyboardDismiss()
		})

		afterEach(() => {
			jest.mocked(Keyboard.dismiss).mockRestore()
			jest.useRealTimers()
		})

		it("should close the keyboard when swiping to another exercise", async () => {
			await seedAndRender([pushUp, benchPress])
			focusInput("set-1")

			swipeToPage(1)

			expectPosition("2 de 2")
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
		})

		it("should close the keyboard when the rest ends and moves to the next exercise", async () => {
			await seedAndRender([singleSetExercise, pushUp]) // rest: 20
			toggleSet("set-single-1")
			focusInput("set-single-1")

			await advanceSeconds(20)

			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expectPosition("2 de 2")
		})

		it("should close the keyboard when opening the exit confirmation", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")

			press(IDS.GO_BACK_BUTTON)

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
		})

		it("should close the keyboard when the native back opens the exit confirmation", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")

			const onPreventedRemove = jest.mocked(usePreventRemove).mock.calls.at(-1)?.[1]
			act(() => {
				onPreventedRemove?.({ data: { action: { type: "GO_BACK" } } })
			})

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
		})

		it("should complete the set when pressing done with the reps filled", async () => {
			await seedAndRender([pushUp]) // rest: 60
			focusInput("set-1")
			fireEvent.changeText(getInput("set-1"), "9")

			press(IDS.KEYBOARD_BAR_DONE_BUTTON)

			expectSetDone("set-1", true)
			expect(getInput("set-1").props.value).toBe("9")
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expectRestTime("01:00")
		})

		it("should only close the keyboard when pressing done with the reps empty", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")

			press(IDS.KEYBOARD_BAR_DONE_BUTTON)

			expectSetDone("set-1", false)
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
		})

		it("should not restart the rest when pressing done on an already completed set", async () => {
			await seedAndRender([pushUp]) // rest: 60
			toggleSet("set-1")
			await advanceSeconds(20)
			focusInput("set-1")

			press(IDS.KEYBOARD_BAR_DONE_BUTTON)

			expectSetDone("set-1", true)
			expectRestTime("00:40")
		})

		it("should complete the set when submitting from the keyboard with the reps filled", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")
			fireEvent.changeText(getInput("set-1"), "9")

			fireEvent(getInput("set-1"), "submitEditing")

			expectSetDone("set-1", true)
		})
	})

	describe("complete set action", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should mark the set as done and start its rest", async () => {
			await seedAndRender([pushUp]) // rest: 60
			expectSetDone("set-1", false)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()

			toggleSet("set-1")

			expectSetDone("set-1", true)
			expectSetDone("set-2", false)
			expectRestTime("01:00")
			expect(screen.queryByTestId(IDS.EXERCISE_SWITCHER)).toBeFalsy()
		})

		it("should allow completing sets in any order", async () => {
			await seedAndRender([pushUp])

			toggleSet("set-3")

			expectSetDone("set-1", false)
			expectSetDone("set-3", true)
		})

		it("should unmark the set and stop its rest when pressing the check again", async () => {
			await seedAndRender([pushUp])

			toggleSet("set-1")
			toggleSet("set-1")

			expectSetDone("set-1", false)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
		})

		it("should return the set to pending and stop its rest when its reps are erased", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			fireEvent.changeText(getInput("set-1"), "")

			expectSetDone("set-1", false)
			expect(getInput("set-1").props.value).toBe("")
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
		})

		it("should keep the set done when its reps are changed to another value", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			fireEvent.changeText(getInput("set-1"), "1")

			expectSetDone("set-1", true)
			expectRestTime("01:00")
		})

		it("should keep the rest of another set when the reps of a done set are erased", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			toggleSet("set-2")

			fireEvent.changeText(getInput("set-1"), "")

			expectSetDone("set-1", false)
			expectSetDone("set-2", true)
			expectRestTime("01:00")
		})

		it("should keep the countdown in one line and limit how much it grows with the system font", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			const { numberOfLines, maxFontSizeMultiplier } = screen.getByTestId(
				IDS.REST_TIMER_VALUE,
			).props
			expect(numberOfLines).toBe(1)
			expect(maxFontSizeMultiplier).toBeLessThanOrEqual(1.3)
		})

		it("should restart the rest when another set is completed while resting", async () => {
			await seedAndRender([pushUp])

			toggleSet("set-1")
			await advanceSeconds(20)
			expectRestTime("00:40")

			toggleSet("set-2")

			expectRestTime("01:00")
		})

		it("should add 10 seconds to the rest countdown on each press", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			press(IDS.ADD_REST_SECONDS_BUTTON)
			expectRestTime("01:10")

			press(IDS.ADD_REST_SECONDS_BUTTON)
			expectRestTime("01:20")
		})

		it("should close the rest panel when the countdown reaches zero", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			await advanceSeconds(60)

			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			expect(screen.getByTestId(IDS.EXERCISE_SWITCHER)).toBeTruthy()
			expectSetDone("set-1", true)
		})

		it("should move to the next exercise after the rest of the last pending set", async () => {
			await seedAndRender([benchPress, pushUp]) // 2 sets, rest: 90

			toggleSet("set-4")
			press(IDS.SKIP_REST_BUTTON)
			expectPosition("1 de 2")

			toggleSet("set-5")
			await advanceSeconds(90)

			expectPosition("2 de 2")
		})

		it("should not leave the exercise while it still has pending sets", async () => {
			await seedAndRender([benchPress, pushUp]) // rest: 90

			toggleSet("set-5") // última série, com a primeira ainda pendente
			await advanceSeconds(90)

			expectPosition("1 de 2")
		})

		it("should skip the exercises already completed when moving forward", async () => {
			await seedAndRender([benchPress, singleSetExercise, pushUp])
			toggleSet("set-single-1")
			toggleSet("set-4")
			toggleSet("set-5")

			await advanceSeconds(90)

			expectPosition("3 de 3")
		})

		it("should follow the finger when the rest ends in the middle of a drag", async () => {
			await seedAndRender([pushUp, singleSetExercise, benchPress]) // rest: 20
			swipeToPage(1)
			toggleSet("set-single-1")

			fireEvent(screen.getByTestId(IDS.EXERCISE_PAGER), "scrollBeginDrag")
			await advanceSeconds(20)
			releaseDragAtPage(0)

			expectPosition("1 de 3")
		})

		it("should stay on the exercise the user swiped to when the rest ends", async () => {
			await seedAndRender([singleSetExercise, pushUp, benchPress]) // rest: 20

			toggleSet("set-single-1")
			swipeToPage(2)
			await advanceSeconds(20)

			expectPosition("3 de 3")
		})

		it("should show a finished-workout alert only after every set is done", async () => {
			const alertSpy = jest.spyOn(Alert, "alert").mockImplementation(() => {})
			await seedAndRender([benchPress, singleSetExercise])

			toggleSet("set-single-1")
			press(IDS.SKIP_REST_BUTTON)
			toggleSet("set-4")
			press(IDS.SKIP_REST_BUTTON)
			expect(alertSpy).not.toHaveBeenCalled()

			toggleSet("set-5")
			press(IDS.SKIP_REST_BUTTON)

			expect(alertSpy).toHaveBeenCalledTimes(1)
			expect(alertSpy).toHaveBeenCalledWith(
				expect.stringMatching(/treino finalizado/i),
			)
		})
	})

	describe("pending sets modal", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should warn about the pending sets after finishing the last exercise", async () => {
			await seedAndRender([pushUp, benchPress, singleSetExercise]) // rest: 20
			toggleSet("set-1")
			swipeToPage(2)
			toggleSet("set-single-1")
			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()

			await advanceSeconds(20)

			expect(screen.getByTestId(IDS.PENDING_SETS_MODAL)).toBeTruthy()
			expect(screen.getByTestId(IDS.PENDING_SETS_MESSAGE).props.children).toContain(
				"4 séries pendentes",
			)
			expectPosition("3 de 3")
		})

		it("should go to the first pending set when pressing the action", async () => {
			await seedAndRender([singleSetExercise, pushUp, benchPress]) // rest: 90
			toggleSet("set-single-1")
			toggleSet("set-1")
			swipeToPage(2)
			toggleSet("set-4")
			toggleSet("set-5")
			await advanceSeconds(90)

			press(IDS.PENDING_SETS_GO_BUTTON)

			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()
			expectPosition("2 de 3") // pushUp, com a série 2 pendente
		})

		it("should limit its texts, so a large system font does not fill the screen", async () => {
			await seedAndRender([pushUp, singleSetExercise]) // rest: 20
			swipeToPage(1)
			toggleSet("set-single-1")
			await advanceSeconds(20)

			expectFontScaleLimit(IDS.PENDING_SETS_MODAL, 2)
		})

		it("should use the singular when only one set is pending", async () => {
			await seedAndRender([singleSetExercise, benchPress])
			swipeToPage(1)
			toggleSet("set-4")
			toggleSet("set-5")

			press(IDS.SKIP_REST_BUTTON)

			expect(screen.getByTestId(IDS.PENDING_SETS_MESSAGE).props.children).toContain(
				"1 série pendente",
			)
		})

		it("should wait for the exit confirmation to close before warning", async () => {
			await seedAndRender([pushUp, singleSetExercise]) // rest: 20
			swipeToPage(1)
			toggleSet("set-single-1")
			press(IDS.GO_BACK_BUTTON)

			await advanceSeconds(20)
			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()

			press(IDS.EXIT_CONFIRMATION_CANCEL_BUTTON)
			expect(screen.getByTestId(IDS.PENDING_SETS_MODAL)).toBeTruthy()
		})

		it("should not warn while the last exercise itself has pending sets", async () => {
			await seedAndRender([pushUp, benchPress])
			swipeToPage(1)
			toggleSet("set-5")

			await advanceSeconds(90)

			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()
			expectPosition("2 de 2")
		})

		it("should not warn when every set is done", async () => {
			jest.spyOn(Alert, "alert").mockImplementation(() => {})
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			await advanceSeconds(20)

			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()
		})
	})

	describe("undo skipped rest", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should resume the rest discounting the time elapsed since the skip", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			await advanceSeconds(10)

			press(IDS.SKIP_REST_BUTTON)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			expect(screen.getByTestId(IDS.UNDO_SKIP_BAR)).toBeTruthy()

			await advanceSeconds(3)
			press(IDS.UNDO_SKIP_BUTTON)

			expectRestTime("00:47")
			expect(screen.queryByTestId(IDS.UNDO_SKIP_BAR)).toBeFalsy()
		})

		it("should return to the exercise of the skipped rest", async () => {
			await seedAndRender([singleSetExercise, pushUp])
			toggleSet("set-single-1")
			press(IDS.SKIP_REST_BUTTON)
			expectPosition("2 de 2")

			press(IDS.UNDO_SKIP_BUTTON)
			toggleSet("set-single-1") // desmarcar encerra o descanso sem avançar de exercício

			expectPosition("1 de 2")
		})

		it("should hide the undo option after 5 seconds", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.SKIP_REST_BUTTON)

			await advanceSeconds(5)

			expect(screen.queryByTestId(IDS.UNDO_SKIP_BAR)).toBeFalsy()
		})

		it("should hide the undo option when the skipped set is unmarked", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.SKIP_REST_BUTTON)

			toggleSet("set-1")

			expect(screen.queryByTestId(IDS.UNDO_SKIP_BAR)).toBeFalsy()
		})
	})

	// 8 — Título real do treino no Header
	it("should render the real workout title in the header", async () => {
		await asTestableRepository(WorkoutExerciseRepo).seed([
			pushUp,
		])

		render(<WorkoutSession />)

		const title = await screen.findByTestId(
			WORKOUT_SESSION_SCREEN_TEST_IDS.WORKOUT_TITLE,
		)
		expect(title.props.children).toBe("Treino de Força")
	})

	// 9 — Erro / treino não encontrado
	it("should go back and show an error toast when the workout is not found", async () => {
		jest.mocked(useLocalSearchParams).mockReturnValue({
			workoutId: "non-existent-workout-id",
		})

		render(<WorkoutSession />)

		await screen.findByTestId(TOAST_ROOT_TEST_ID)
		expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
			"Treino não encontrado",
		)

		await waitFor(() => {
			expect(mockBack).toHaveBeenCalled()
		})
	})

	describe("exit confirmation", () => {
		beforeEach(async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				pushUp,
			])
		})

		it("should open the exit confirmation modal when pressing header go back", async () => {
			render(<WorkoutSession />)
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER)

			fireEvent.press(
				screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.GO_BACK_BUTTON),
			)

			expect(
				await screen.findByTestId(
					WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
				),
			).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should open the exit confirmation modal on native back navigation and prevent it", async () => {
			render(<WorkoutSession />)
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER)

			const lastCall = jest.mocked(usePreventRemove).mock.calls.at(-1)
			expect(lastCall?.[0]).toBe(true) // preventRemove ligado enquanto não confirmou saída

			const onPreventedRemove = lastCall?.[1]
			act(() => {
				onPreventedRemove?.({ data: { action: { type: "GO_BACK" } } })
			})

			expect(
				await screen.findByTestId(
					WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
				),
			).toBeTruthy()
		})

		it("should close the modal and stay on screen when tapping outside", async () => {
			render(<WorkoutSession />)
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER)

			fireEvent.press(
				screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.GO_BACK_BUTTON),
			)
			await screen.findByTestId(
				WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
			)

			const overlay = screen.UNSAFE_getAllByType(TouchableWithoutFeedback)[0]
			await act(async () => {
				fireEvent.press(overlay)
			})

			// Conta os elementos: imprimir o elemento na falha é lento e esgotaria o waitFor
			await waitFor(() => {
				expect(
					screen.queryAllByTestId(
						WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
					).length,
				).toBe(0)
			})
			expect(
				screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER),
			).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should close the modal and stay on screen when pressing cancel", async () => {
			render(<WorkoutSession />)
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER)

			fireEvent.press(
				screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.GO_BACK_BUTTON),
			)
			await screen.findByTestId(
				WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
			)

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_CANCEL_BUTTON,
					),
				)
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(
						WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
					).length,
				).toBe(0)
			})
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should navigate back when confirming exit", async () => {
			render(<WorkoutSession />)
			await screen.findByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.EXERCISE_PAGER)

			fireEvent.press(
				screen.getByTestId(WORKOUT_SESSION_SCREEN_TEST_IDS.GO_BACK_BUTTON),
			)
			await screen.findByTestId(
				WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_MODAL,
			)

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_SESSION_SCREEN_TEST_IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON,
					),
				)
			})

			await waitFor(() => {
				expect(mockBack).toHaveBeenCalled()
			})
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

type SeededExercise = (typeof workoutSessionMocks.exercisesWithSets)[number]

async function seedAndRender(exercises: SeededExercise[]) {
	await asTestableRepository(WorkoutExerciseRepo).seed(exercises)
	render(<WorkoutSession />)
	await screen.findByTestId(IDS.EXERCISE_PAGER)
}

function getPage({ id }: SeededExercise) {
	return within(screen.getByTestId(IDS.EXERCISE_PAGE({ id })))
}

function getInput(setId: string) {
	return screen.getByTestId(IDS.SET_ITEM_INPUT({ id: setId }))
}

function press(testID: string) {
	fireEvent.press(screen.getByTestId(testID))
}

function toggleSet(setId: string) {
	press(IDS.SET_ITEM_CHECK_BUTTON({ id: setId }))
}

function getPagerScrollEvent(page: number) {
	const { width, height } = Dimensions.get("window")
	return {
		nativeEvent: {
			contentOffset: { x: page * width, y: 0 },
			contentSize: { width: width * 3, height },
			layoutMeasurement: { width, height },
		},
	}
}

function scrollPagerTo(page: number) {
	fireEvent.scroll(screen.getByTestId(IDS.EXERCISE_PAGER), getPagerScrollEvent(page))
}

function releaseDragAtPage(page: number) {
	const pager = screen.getByTestId(IDS.EXERCISE_PAGER)
	scrollPagerTo(page)
	fireEvent(pager, "scrollEndDrag", getPagerScrollEvent(page))
	fireEvent(pager, "momentumScrollEnd", getPagerScrollEvent(page))
}

function swipeToPage(page: number) {
	fireEvent(screen.getByTestId(IDS.EXERCISE_PAGER), "scrollBeginDrag")
	scrollPagerTo(page)
}

// O foco nativo não existe no Jest: guarda o campo focado para que fechar o
// teclado dispare o blur dele, como acontece no aparelho.
let focusedSetId: string | null = null

function mockKeyboardDismiss() {
	focusedSetId = null
	jest.spyOn(Keyboard, "dismiss").mockImplementation(() => {
		if (!focusedSetId) return
		const setId = focusedSetId
		focusedSetId = null
		fireEvent(getInput(setId), "blur")
	})
}

function focusInput(setId: string) {
	fireEvent(getInput(setId), "focus")
	focusedSetId = setId
	expect(screen.getByTestId(IDS.KEYBOARD_BAR)).toBeTruthy()
}

// Falsifica só os timers. Se os microtasks também forem falsos, os que o React
// deixou pendentes se perdem na volta aos timers reais e travam os testes seguintes.
function useFakeCountdownTimers() {
	jest.useFakeTimers({
		doNotFake: ["nextTick", "queueMicrotask", "setImmediate", "clearImmediate"],
	})
}

async function advanceSeconds(seconds: number) {
	await act(async () => {
		jest.advanceTimersByTime(seconds * 1000)
	})
}

function expectSetDone(setId: string, isDone: boolean) {
	expect(
		screen.getByTestId(IDS.SET_ITEM_CHECK_BUTTON({ id: setId })).props
			.accessibilityState?.checked,
	).toBe(isDone)
}

// Vale para todos os textos dentro do elemento, inclusive ele mesmo
function expectFontScaleLimit(testID: string, limit: number) {
	const texts: { props: TextProps }[] = screen
		.getByTestId(testID)
		.findAll((node: { type: unknown }) => node.type === "Text")
	expect(texts.length).toBeGreaterThan(0)
	texts.forEach(({ props }) => {
		expect(props.maxFontSizeMultiplier).toBeLessThanOrEqual(limit)
	})
}

function expectRestTime(time: string) {
	expect(screen.getByTestId(IDS.REST_TIMER_VALUE).props.children).toBe(time)
}

function expectPosition(position: string) {
	expect(screen.getByTestId(IDS.EXERCISE_POSITION).props.children).toBe(position)
}

function expectDisabled(testID: string, isDisabled: boolean) {
	expect(!!screen.getByTestId(testID).props.accessibilityState?.disabled).toBe(
		isDisabled,
	)
}
