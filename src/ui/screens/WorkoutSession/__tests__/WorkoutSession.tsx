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
import { WorkoutModel } from "@/domains/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { WorkoutSessionRepo } from "@/repos/WorkoutSession"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"
import { AuthRepo } from "@/repos/Auth"
import { AuthModel } from "@/domains/Auth"
import { AppError } from "@/errors"
import { workoutSessionMocks } from "../__mocks__/workoutSessionMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { usePreventRemove } from "@react-navigation/native"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"
import {
	Dimensions,
	Keyboard,
	KeyboardAvoidingView,
	Modal as RNModal,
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
const {
	workout,
	workoutWithPhoto,
	workoutWithDefaultBanner,
	singleSetExercise,
	multiMuscleExercise,
	oldGoalsExercise,
	restsExercise,
	pastSessions,
	suggestionSessions,
} = workoutSessionMocks

const WINDOW_WIDTH = Dimensions.get("window").width

let user: AuthModel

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
		await asTestableRepository(WorkoutSessionRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			back: mockBack,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({
			workoutId: workoutSessionMocks.workout.id,
		})
		user = await AuthRepo.signInAnonymous({ name: "Test User" })
		await seedWorkout(workoutSessionMocks.workout)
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

		it("should render the planned reps of each set as goal and, without a last session, as suggestion", async () => {
			await seedAndRender([pushUp])

			const goals = screen.getAllByTestId(IDS.SET_ITEM_REPS)
			expect(goals[0].props.children).toContain(12)
			expect(goals[1].props.children).toContain(8)
			expectSuggestions({ "set-1": "12", "set-2": "8", "set-3": "15" })
			expect(getInput("set-1").props.value).toBe("")
		})

		it("should render the rest of each set in minutes and seconds", async () => {
			await seedAndRender([restsExercise])

			const rests = screen.getAllByTestId(IDS.SET_ITEM_REST)
			expect(rests.map(({ props }) => props.children)).toEqual([
				"1min 30s de descanso",
				"2min de descanso",
				"45s de descanso",
				"Sem descanso",
				"1min 30s de descanso",
			])
		})
	})

	describe("suggested reps", () => {
		it("should suggest the reps of the last session, even above the goal, which stays visible", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])

			expectSuggestions({ "set-1": "10", "set-2": "9" })
			const goals = screen.getAllByTestId(IDS.SET_ITEM_REPS)
			expect(goals[0].props.children).toContain(12)
			expect(goals[1].props.children).toContain(8)
			expect(getInput("set-1").props.value).toBe("")
			expectSetDone("set-1", false)
		})

		it("should suggest the goal for the sets and exercises missing in the last session, even if an older one has them", async () => {
			await seedSessions([suggestionSessions.last, suggestionSessions.older])
			await seedAndRender([pushUp, benchPress])

			expectSuggestions({ "set-3": "15", "set-4": "10", "set-5": "10" })
		})

		it("should suggest the goal for an exercise the last session has without sets", async () => {
			await seedSessions([suggestionSessions.older, suggestionSessions.notDone])

			await seedAndRender([pushUp, benchPress])

			expectSuggestions({ "set-1": "10", "set-4": "10", "set-5": "10" })
		})

		it("should use the session that ended last", async () => {
			await seedSessions([
				suggestionSessions.endedLater,
				suggestionSessions.last,
				suggestionSessions.older,
			])
			await seedAndRender([pushUp])

			expectSuggestions({ "set-1": "11", "set-2": "7", "set-3": "6" })
		})

		it("should ignore the sessions of other workouts and other users", async () => {
			await seedSessions([suggestionSessions.last, suggestionSessions.otherWorkout])
			await seedSessions([suggestionSessions.endedLater], "other-user")
			await seedAndRender([pushUp])

			expectSuggestions({ "set-1": "10", "set-2": "9", "set-3": "15" })
		})

		it("should ignore the sets of the last session beyond the current plan", async () => {
			await seedSessions([suggestionSessions.extraSets])
			await seedAndRender([benchPress])

			expect(screen.queryAllByTestId(IDS.SET_ITEM).length).toBe(2)
			expectSuggestions({ "set-4": "9", "set-5": "8" })
		})

		it("should keep the reps of each exercise when their order changed", async () => {
			await seedSessions([suggestionSessions.otherOrder])
			await seedAndRender([pushUp, benchPress])

			expectSuggestions({ "set-1": "11", "set-2": "5", "set-3": "4" })
			expectSuggestions({ "set-4": "7", "set-5": "6" })
		})

		it("should suggest and save zero when it was what the last session had", async () => {
			await seedSessions([suggestionSessions.zeroReps])
			await seedAndRender([pushUp])
			expectSuggestions({ "set-1": "0" })

			toggleSet("set-1")

			expect(getInput("set-1").props.value).toBe("0")
			await saveAndExit()
			expect(await getSavedReps()).toEqual([[0]])
		})

		it("should save the accepted suggestions, from the last session and from the goal, and only them", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp, benchPress])
			toggleSet("set-1") // último treino
			toggleSet("set-3") // meta

			await saveAndExit()

			// O supino não foi feito
			expect(await getSavedReps()).toEqual([[10, 15], []])
		})

		it("should suggest and save only reps that could be typed, whatever the goal", async () => {
			await seedAndRender([oldGoalsExercise]) // metas: 10.5 e 1200
			expectSuggestions({ "set-decimal": "11", "set-long": "999" })
			toggleSet("set-decimal")
			toggleSet("set-long")

			press(IDS.FINISH_BUTTON)
			await waitForGoBack()

			expect(await getSavedReps()).toEqual([[11, 999]])
		})

		it("should prefer the typed reps over the suggestion", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])
			typeReps("set-1", "13")
			toggleSet("set-1")

			await saveAndExit()

			expect(await getSavedReps()).toEqual([[13]])
		})

		it("should keep the accepted reps when the set is unmarked", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])

			toggleSet("set-1")
			toggleSet("set-1")

			expectSetDone("set-1", false)
			expect(getInput("set-1").props.value).toBe("10")
		})

		it("should show the suggestion again when the reps of a done set are erased", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])
			toggleSet("set-1")

			typeReps("set-1", "")

			expectSetDone("set-1", false)
			expect(getInput("set-1").props.value).toBe("")
			expectSuggestions({ "set-1": "10" })
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
		})

		it("should open the finish modal when the suggestion of the last pending set is accepted", async () => {
			await seedAndRender([singleSetExercise])

			toggleSet("set-single-1")

			expect(getInput("set-single-1").props.value).toBe("30")
			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
		})
	})

	describe("last session loading", () => {
		it("should keep loading until the last session is known", async () => {
			const answer = holdLastSession()
			await seedSessions([suggestionSessions.last])
			await asTestableRepository(WorkoutExerciseRepo).seed([pushUp])
			render(<WorkoutSession />)
			await waitForWorkoutToLoad()

			expect(screen.getByTestId(IDS.LOADING_STATE)).toBeTruthy()

			answer()
			await screen.findByTestId(IDS.EXERCISE_PAGER)
			expectSuggestions({ "set-1": "10" })
		})

		it("should open with the goal, and without a toast, when the last session cannot be read", async () => {
			jest.spyOn(
				WorkoutSessionRepo,
				"getLastSessionByWorkout",
			).mockRejectedValueOnce(new Error("Falha simulada"))
			await seedSessions([suggestionSessions.last])

			await seedAndRender([pushUp])

			expectSuggestions({ "set-1": "12", "set-2": "8", "set-3": "15" })
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeFalsy()
		})

		it("should leave with the same suggestions, without waiting for the new ones", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])
			typeReps("set-1", "20")
			toggleSet("set-1")
			const answer = holdLastSession()

			await saveAndExit()
			expect(screen.getByTestId(IDS.EXERCISE_PAGER)).toBeTruthy()
			expectSuggestions({ "set-2": "9" })

			await act(async () => answer())
			expectSuggestions({ "set-2": "9" })
		})

		it("should open again with the reps just saved, never showing the old ones", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp])
			typeReps("set-1", "20")
			toggleSet("set-1")
			const answer = holdLastSession()
			await saveAndExit()

			reopen()
			expect(screen.getByTestId(IDS.LOADING_STATE)).toBeTruthy()

			answer()
			await screen.findByTestId(IDS.EXERCISE_PAGER)
			expectSuggestions({ "set-1": "20", "set-2": "8", "set-3": "15" })
		})

		it("should shift the next suggestions when a set is skipped", async () => {
			await seedAndRender([pushUp])
			typeReps("set-1", "10")
			toggleSet("set-1")
			typeReps("set-3", "7")
			toggleSet("set-3")
			await saveAndExit()

			reopen()

			await screen.findByTestId(IDS.EXERCISE_PAGER)
			expectSuggestions({ "set-1": "10", "set-2": "7", "set-3": "15" })
		})
	})

	describe("suggested reps modal", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should open from the label, announced as a button that tells what it explains", async () => {
			await seedAndRender([pushUp])
			const { accessibilityRole, accessibilityLabel } = screen.getByTestId(
				IDS.SUGGESTED_REPS_BUTTON,
			).props
			expect(accessibilityRole).toBe("button")
			expect(accessibilityLabel).toBe("Feito. O que são as repetições sugeridas?")
			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()

			press(IDS.SUGGESTED_REPS_BUTTON)

			expect(screen.getByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeTruthy()
		})

		it.each([
			["the button", () => press(IDS.SUGGESTED_REPS_CLOSE_BUTTON)],
			["the X", () => pressCloseIcon()],
			["a tap outside", () => pressOutsideModal()],
			["the Android back", () => requestCloseModal()],
		])("should close with %s", async (_, close) => {
			await seedAndRender([pushUp])
			press(IDS.SUGGESTED_REPS_BUTTON)

			close()

			await waitForModalToClose(IDS.SUGGESTED_REPS_MODAL)
			expect(screen.getByTestId(IDS.EXERCISE_PAGER)).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should limit its texts, so a large system font does not fill the screen", async () => {
			await seedAndRender([pushUp])
			expectFontScaleLimit(IDS.SUGGESTED_REPS_BUTTON, 1.3)

			press(IDS.SUGGESTED_REPS_BUTTON)

			expectFontScaleLimit(IDS.SUGGESTED_REPS_MODAL, 2)
		})

		it("should keep the rest running, and hold the pending sets warning until it closes", async () => {
			await seedAndRender([pushUp, singleSetExercise]) // rest: 20
			swipeToPage(1)
			toggleSet("set-single-1")
			fireEvent.press(
				getPage(singleSetExercise).getByTestId(IDS.SUGGESTED_REPS_BUTTON),
			)

			await advanceSeconds(5)
			expectRestTime("00:15")

			await advanceSeconds(15)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			expect(screen.getByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()

			press(IDS.SUGGESTED_REPS_CLOSE_BUTTON)
			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()
			expect(screen.getByTestId(IDS.PENDING_SETS_MODAL)).toBeTruthy()
		})

		it("should wait for the exit confirmation when both are pressed at once", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			pressAtOnce(IDS.GO_BACK_BUTTON, IDS.SUGGESTED_REPS_BUTTON)
			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()

			press(IDS.EXIT_CONFIRMATION_CANCEL_BUTTON)
			expect(screen.getByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeTruthy()

			press(IDS.SUGGESTED_REPS_CLOSE_BUTTON)
			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()
		})

		it("should wait for the finish modal when the last set is done at the same time", async () => {
			await seedAndRender([singleSetExercise])

			pressAtOnce(
				IDS.SET_ITEM_CHECK_BUTTON({ id: "set-single-1" }),
				IDS.SUGGESTED_REPS_BUTTON,
			)

			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()
		})

		it("should ignore a press that arrives with another modal already open", async () => {
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			press(IDS.SUGGESTED_REPS_BUTTON)
			pressOutsideModal()
			await waitForModalToClose(IDS.FINISH_MODAL)

			expect(screen.queryByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeFalsy()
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

	// Ao dobrar o aparelho ou dividir a tela
	describe("window width change", () => {
		const NEW_WIDTH = 1200

		afterEach(() => resizeWindow(WINDOW_WIDTH))

		it("should keep the open exercise", async () => {
			await seedAndRender([pushUp, benchPress, squat])
			swipeToPage(2)

			// A rolagem do sistema vem antes de a tela saber a largura
			scrollPagerTo(1, NEW_WIDTH)
			expectPosition("3 de 3")
			resizeWindow(NEW_WIDTH)

			expectPosition("3 de 3")
			expect(screen.getByTestId(IDS.EXERCISE_PAGER).props.contentOffset.x).toBe(
				2 * NEW_WIDTH,
			)

			swipeToPage(1)

			expectPosition("2 de 3")
		})

		// O campo em foco é remontado, e o aparelho não avisa que ele perdeu o foco
		it("should leave the typing mode, keeping what was typed", async () => {
			await seedAndRender([pushUp, benchPress])
			fireEvent(getInput("set-1"), "focus")
			typeReps("set-1", "9")

			resizeWindow(NEW_WIDTH)

			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expect(getInput("set-1").props.value).toBe("9")
			expectSetDone("set-1", false)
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
			;[IDS.EXERCISE_NAME, IDS.SET_ITEM_REPS].forEach((testID) => {
				expect(screen.getByTestId(testID).props.maxFontSizeMultiplier).toBe(2)
			})
			expect(getInput("set-single-1").props.maxFontSizeMultiplier).toBe(2)
		})
	})

	describe("performed reps", () => {
		it("should keep only digits in the reps input", async () => {
			await seedAndRender([pushUp])

			fireEvent.changeText(getInput("set-1"), "1a.0")

			expect(getInput("set-1").props.value).toBe("10")
		})

		it("should accept the suggestion when completing a set without typing", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp]) // rest: 60

			toggleSet("set-2")

			expectSetDone("set-2", true)
			expect(getInput("set-2").props.value).toBe("9")
			expectRestTime("01:00")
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

		// O Screen já sobe o conteúdo: outra área aqui dentro subiria a barra duas vezes
		it("should leave the space of the keyboard to the screen", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")

			expect(screen.UNSAFE_getAllByType(KeyboardAvoidingView).length).toBe(1)
		})

		it("should close the keyboard, without completing the set, when swiping to another exercise", async () => {
			await seedAndRender([pushUp, benchPress])
			focusInput("set-1")

			swipeToPage(1)

			expectPosition("2 de 2")
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expectSetDone("set-1", false)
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
			toggleSet("set-2")
			focusInput("set-1")

			press(IDS.GO_BACK_BUTTON)

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
		})

		it("should close the keyboard when the native back opens the exit confirmation", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-2")
			focusInput("set-1")

			goBackNatively()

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

		it("should accept the suggestion when pressing done with the reps empty", async () => {
			await seedSessions([suggestionSessions.last])
			await seedAndRender([pushUp]) // rest: 60
			focusInput("set-1")

			press(IDS.KEYBOARD_BAR_DONE_BUTTON)

			expectSetDone("set-1", true)
			expect(getInput("set-1").props.value).toBe("10")
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expectRestTime("01:00")
		})

		it("should close the keyboard without completing the set when explaining the suggestion", async () => {
			await seedAndRender([pushUp])
			focusInput("set-1")

			press(IDS.SUGGESTED_REPS_BUTTON)

			expect(screen.getByTestId(IDS.SUGGESTED_REPS_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.KEYBOARD_BAR)).toBeFalsy()
			expectSetDone("set-1", false)
			expect(getInput("set-1").props.value).toBe("")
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

		it("should not leave the rest panel open after a set without rest", async () => {
			await seedAndRender([restsExercise])

			toggleSet("set-rest-0")

			expectSetDone("set-rest-0", true)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			expect(screen.getByTestId(IDS.EXERCISE_SWITCHER)).toBeTruthy()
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

		it("should not warn while leaving, when the rest ended behind the exit confirmation", async () => {
			await seedAndRender([pushUp, singleSetExercise]) // rest: 20
			swipeToPage(1)
			toggleSet("set-single-1")
			press(IDS.GO_BACK_BUTTON)
			await advanceSeconds(20)

			press(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON)
			await waitForGoBack()

			expect(screen.queryByTestId(IDS.PENDING_SETS_MODAL)).toBeFalsy()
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
		it("should open the exit confirmation when pressing back with a set done", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			press(IDS.GO_BACK_BUTTON)

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MESSAGE).props.children).toBe(
				"A série que você fez será salva.",
			)
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should tell how many sets will be saved", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			toggleSet("set-2")

			press(IDS.GO_BACK_BUTTON)

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MESSAGE).props.children).toBe(
				"As 2 séries que você fez serão salvas.",
			)
		})

		it("should limit its texts, so a large system font does not fill the screen", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			press(IDS.GO_BACK_BUTTON)

			expectFontScaleLimit(IDS.EXIT_CONFIRMATION_MODAL, 2)
		})

		it("should open the exit confirmation on native back navigation and prevent it", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			goBackNatively()

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should leave without confirmation nor saving when no set is done", async () => {
			await seedAndRender([pushUp])
			typeReps("set-1", "9") // preenchida, mas não marcada
			expectNativeBackAllowed()

			press(IDS.GO_BACK_BUTTON)

			expect(screen.queryByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeFalsy()
			expect(mockBack).toHaveBeenCalledTimes(1)
			expect(await getSavedSessions()).toEqual([])
		})

		it("should leave without confirmation nor saving when the only done set is unmarked", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			toggleSet("set-1")
			expectNativeBackAllowed()

			press(IDS.GO_BACK_BUTTON)

			expect(screen.queryByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeFalsy()
			expect(mockBack).toHaveBeenCalledTimes(1)
			expect(await getSavedSessions()).toEqual([])
		})

		it("should close the modal and stay on screen when tapping outside", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.GO_BACK_BUTTON)

			pressOutsideModal()

			await waitForModalToClose(IDS.EXIT_CONFIRMATION_MODAL)
			expect(screen.getByTestId(IDS.EXERCISE_PAGER)).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
			expect(await getSavedSessions()).toEqual([])
		})

		it("should close the modal and stay on screen when pressing cancel", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.GO_BACK_BUTTON)

			press(IDS.EXIT_CONFIRMATION_CANCEL_BUTTON)

			expect(screen.queryByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeFalsy()
			expectSetDone("set-1", true)
			expect(mockBack).not.toHaveBeenCalled()
			expect(await getSavedSessions()).toEqual([])
		})

		it("should save the session, leave and show a toast when confirming", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")

			await saveAndExit()

			expect(screen.queryByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeFalsy()
			expectToast("Treino finalizado!")
			expect((await getSavedSessions()).length).toBe(1)
		})

		it("should save only once when confirming twice", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.GO_BACK_BUTTON)

			pressTwice(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON)
			await waitForGoBack()

			expect((await getSavedSessions()).length).toBe(1)
		})

		it("should disable the buttons while saving", async () => {
			const finishSaving = holdSave()
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.GO_BACK_BUTTON)

			press(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON)

			await waitFor(() => expectDisabled(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON, true))
			expectDisabled(IDS.EXIT_CONFIRMATION_CANCEL_BUTTON, true)

			finishSaving()
			await waitForGoBack()
		})

		it("should stay open while saving, even when tapping outside", async () => {
			const finishSaving = holdSave()
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.GO_BACK_BUTTON)
			press(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON)
			await waitFor(() => expectDisabled(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON, true))

			pressOutsideModal()
			await waitForCloseAnimation()

			expect(screen.getByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeTruthy()
			finishSaving()
			await waitForGoBack()
		})

		it("should leave with an error toast when saving fails", async () => {
			mockSaveFailure()
			await seedAndRender([pushUp])
			toggleSet("set-1")

			await saveAndExit()

			expect(screen.queryByTestId(IDS.EXIT_CONFIRMATION_MODAL)).toBeFalsy()
			expectToast("Erro ao salvar")
			expect(await getSavedSessions()).toEqual([])
		})
	})

	describe("finish modal", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should open when the last pending set is done, whatever its position", async () => {
			await seedAndRender([benchPress, singleSetExercise])
			toggleSet("set-single-1")
			toggleSet("set-5")
			expect(screen.queryByTestId(IDS.FINISH_MODAL)).toBeFalsy()

			toggleSet("set-4")

			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.FINISH_ERROR)).toBeFalsy()
			expect(screen.queryByTestId(IDS.FINISH_WITHOUT_SAVING_BUTTON)).toBeFalsy()
		})

		it("should open when the last pending set is done from the keyboard", async () => {
			await seedAndRender([singleSetExercise])
			fireEvent(getInput("set-single-1"), "focus")
			typeReps("set-single-1", "30")

			press(IDS.KEYBOARD_BAR_DONE_BUTTON)

			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
		})

		it("should stop the current rest and not start another", async () => {
			await seedAndRender([benchPress]) // rest: 90
			toggleSet("set-4")
			expect(screen.getByTestId(IDS.REST_PANEL)).toBeTruthy()

			toggleSet("set-5")

			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()
			await advanceSeconds(90)
			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
		})

		it("should not offer to undo a rest skipped before the last set", async () => {
			await seedAndRender([benchPress])
			toggleSet("set-4")
			press(IDS.SKIP_REST_BUTTON)

			toggleSet("set-5")

			expect(screen.queryByTestId(IDS.UNDO_SKIP_BAR)).toBeFalsy()
		})

		it("should limit its texts, so a large system font does not fill the screen", async () => {
			mockSaveFailure()
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			press(IDS.FINISH_BUTTON)
			await screen.findByTestId(IDS.FINISH_ERROR)

			expectFontScaleLimit(IDS.FINISH_MODAL, 2)
		})

		it("should close without saving and reopen when a set is unmarked and marked again", async () => {
			await seedAndRender([benchPress])
			toggleSet("set-4")
			toggleSet("set-5")

			pressOutsideModal()
			await waitForModalToClose(IDS.FINISH_MODAL)
			expectSetDone("set-4", true)
			expectSetDone("set-5", true)
			expect(mockBack).not.toHaveBeenCalled()
			expect(await getSavedSessions()).toEqual([])

			toggleSet("set-4")
			expect(screen.queryByTestId(IDS.FINISH_MODAL)).toBeFalsy()
			toggleSet("set-4")
			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
		})

		it("should let the workout be saved from the back button after being closed", async () => {
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			pressOutsideModal()
			await waitForModalToClose(IDS.FINISH_MODAL)

			await saveAndExit()

			expect((await getSavedSessions()).length).toBe(1)
		})

		it("should save the session, leave and show a toast when finishing", async () => {
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			await finish()

			expect(screen.queryByTestId(IDS.FINISH_MODAL)).toBeFalsy()
			expectToast("Treino finalizado!")
			expect((await getSavedSessions()).length).toBe(1)
		})

		it("should save only once when finishing twice", async () => {
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			pressTwice(IDS.FINISH_BUTTON)
			await waitForGoBack()

			expect((await getSavedSessions()).length).toBe(1)
		})

		it("should stay open with the error, and without a toast, when saving fails", async () => {
			mockSaveFailure()
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			press(IDS.FINISH_BUTTON)

			expect((await screen.findByTestId(IDS.FINISH_ERROR)).props.children).toBe(
				"Erro ao salvar. Tente de novo.",
			)
			expect(screen.getByTestId(IDS.FINISH_WITHOUT_SAVING_BUTTON)).toBeTruthy()
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeFalsy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should stay open while saving, so the error is not missed", async () => {
			const failSaving = holdSave({ shouldFail: true })
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			press(IDS.FINISH_BUTTON)
			await waitFor(() => expectDisabled(IDS.FINISH_BUTTON, true))

			pressOutsideModal()

			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
			failSaving()
			expect(await screen.findByTestId(IDS.FINISH_ERROR)).toBeTruthy()
			expect(mockBack).not.toHaveBeenCalled()
		})

		it("should save with the end of the press that worked when trying again", async () => {
			mockSaveFailure()
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			press(IDS.FINISH_BUTTON)
			await screen.findByTestId(IDS.FINISH_ERROR)
			await advanceSeconds(30)

			const finishedAt = Date.now()
			await finish()

			const sessions = await getSavedSessions()
			expect(sessions.length).toBe(1)
			expect(sessions[0].endDate.getTime()).toBe(finishedAt)
			expectToast("Treino finalizado!")
		})

		it("should leave without saving nor toast when finishing without saving", async () => {
			mockSaveFailure()
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			press(IDS.FINISH_BUTTON)

			fireEvent.press(await screen.findByTestId(IDS.FINISH_WITHOUT_SAVING_BUTTON))

			expect(mockBack).toHaveBeenCalledTimes(1)
			expect(screen.queryByTestId(IDS.FINISH_MODAL)).toBeFalsy()
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeFalsy()
			expect(await getSavedSessions()).toEqual([])
		})

		it("should not show an old error when it opens again", async () => {
			mockSaveFailure()
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")
			press(IDS.FINISH_BUTTON)
			await screen.findByTestId(IDS.FINISH_ERROR)
			pressOutsideModal()
			await waitForModalToClose(IDS.FINISH_MODAL)

			toggleSet("set-single-1")
			toggleSet("set-single-1")

			expect(screen.getByTestId(IDS.FINISH_MODAL)).toBeTruthy()
			expect(screen.queryByTestId(IDS.FINISH_ERROR)).toBeFalsy()
		})
	})

	describe("saved session", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should save a full copy of the workout when everything is done", async () => {
			const openedAt = Date.now()
			await seedAndRender([benchPress, singleSetExercise])
			typeReps("set-4", "9")
			toggleSet("set-4")
			typeReps("set-5", "7")
			toggleSet("set-5")
			await advanceSeconds(45)
			toggleSet("set-single-1")

			const finishedAt = Date.now()
			await finish()

			expect(await getSavedSessions()).toEqual([
				{
					id: expect.any(String),
					userId: user.id,
					workoutId: workout.id,
					workoutTitle: "Treino de Força",
					workoutDescription: "Treino para ganho de força",
					workoutCategory: "strength",
					workoutImageUrl: workout.imageUrl,
					startDate: new Date(openedAt),
					endDate: new Date(finishedAt),
					plannedExercisesCount: 2,
					exercises: [
						{
							id: expect.any(String),
							exerciseId: expect.any(String),
							name: "Supino",
							musclesGroups: ["chest"],
							bannerUrl: null,
							position: 1,
							sets: [
								{
									id: expect.any(String),
									position: 1,
									plannedReps: 10,
									plannedRest: 90,
									reps: 9,
									rest: 90,
								},
								{
									id: expect.any(String),
									position: 2,
									plannedReps: 10,
									plannedRest: 90,
									reps: 7,
									rest: 90,
								},
							],
						},
						{
							id: expect.any(String),
							exerciseId: expect.any(String),
							name: "Prancha",
							musclesGroups: ["core"],
							bannerUrl: null,
							position: 2,
							sets: [
								{
									id: expect.any(String),
									position: 1,
									plannedReps: 30,
									plannedRest: 20,
									reps: 30,
									rest: 0,
								},
							],
						},
					],
				},
			])
		})

		it("should save only the file name of a photo from the gallery", async () => {
			await seedWorkout(workoutWithPhoto)
			await seedAndRender([pushUp])
			toggleSet("set-1")

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(session.workoutImageUrl).toBe("workout-1_1735689600000.jpg")
		})

		it("should save the default banner of the workout as it is", async () => {
			await seedWorkout(workoutWithDefaultBanner)
			await seedAndRender([pushUp])
			toggleSet("set-1")

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(session.workoutImageUrl).toBe(workoutWithDefaultBanner.imageUrl)
		})

		it("should save every exercise of the plan, with only the done sets renumbered", async () => {
			await seedAndRender([pushUp, benchPress, squat])
			toggleSet("set-7") // segunda série do agachamento
			toggleSet("set-3")
			toggleSet("set-1")
			typeReps("set-2", "8") // preenchida, mas não marcada

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(
				session.exercises.map(({ name, position, sets }) => ({
					name,
					position,
					sets: sets.map((set) => [set.position, set.reps]),
				})),
			).toEqual([
				{
					name: "Flexão de braço",
					position: 1,
					sets: [
						[1, 12],
						[2, 15],
					],
				},
				{ name: "Supino", position: 2, sets: [] },
				{ name: "Agachamento", position: 3, sets: [[1, 15]] },
			])
		})

		// Sem séries não há como fazê-lo, e o treino apareceria sempre como incompleto
		it("should leave out an exercise without sets in the plan", async () => {
			await seedAndRender([{ ...benchPress, sets: [] }, pushUp])
			toggleSet("set-1")

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(session.exercises.map(({ name, position }) => [name, position])).toEqual([
				["Flexão de braço", 1],
			])
			expect(session.plannedExercisesCount).toBe(1)
		})

		it("should save how many exercises the workout had when leaving before the end", async () => {
			await seedAndRender([pushUp, benchPress, squat])
			toggleSet("set-1")

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(session.exercises.map(({ sets }) => sets.length)).toEqual([1, 0, 0])
			expect(session.plannedExercisesCount).toBe(3)
		})

		it("should save the suggestion of a set whose check was pressed without typing", async () => {
			await seedAndRender([pushUp])
			typeReps("set-1", "11")
			toggleSet("set-1")
			toggleSet("set-2")

			await saveAndExit()

			expect(await getSavedReps()).toEqual([[11, 8]])
		})

		it("should save the reps corrected after the set was done", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			typeReps("set-1", "7")

			await saveAndExit()

			const [session] = await getSavedSessions()
			expect(session.exercises[0].sets[0].reps).toBe(7)
		})

		it("should not change when the original workout is edited or deleted", async () => {
			await seedAndRender([pushUp, benchPress])
			toggleSet("set-1")
			toggleSet("set-4")
			await saveAndExit()
			const savedBefore = JSON.stringify(await getSavedSessions())

			await WorkoutRepo.updateWorkout({
				...workout,
				userId: user.id,
				title: "Outro nome",
			})
			await WorkoutExerciseRepo.updateExerciseSets(pushUp.id, [{ reps: 1, rest: 1 }])
			await WorkoutExerciseRepo.removeExercise(benchPress.id)
			await WorkoutRepo.deleteWorkout(workout.id)

			expect(JSON.stringify(await getSavedSessions())).toBe(savedBefore)
		})

		it("should be listed with the other sessions of the user, from newest to oldest", async () => {
			await asTestableRepository(WorkoutSessionRepo).seed([
				{ ...pastSessions[0], userId: user.id },
				{ ...pastSessions[1], userId: user.id },
				{ ...pastSessions[1], id: "other-user-session", userId: "other-user" },
			])
			await seedAndRender([singleSetExercise])
			toggleSet("set-single-1")

			await finish()

			const titles = (await getSavedSessions()).map((s) => s.workoutTitle)
			expect(titles).toEqual(["Treino de Força", "Treino recente", "Treino antigo"])
		})
	})

	describe("saved rest", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should save the planned rest plus the added seconds", async () => {
			await seedAndRender([pushUp]) // rest: 60
			toggleSet("set-1")
			press(IDS.ADD_REST_SECONDS_BUTTON)
			press(IDS.ADD_REST_SECONDS_BUTTON)
			await advanceSeconds(80)
			toggleSet("set-2")
			await advanceSeconds(60)

			await saveAndExit()

			expect(await getSavedRests()).toEqual([80, 60])
		})

		it("should save zero when the rest is skipped, even after part of it", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.ADD_REST_SECONDS_BUTTON)
			await advanceSeconds(30)
			press(IDS.SKIP_REST_BUTTON)

			await saveAndExit()

			expect(await getSavedRests()).toEqual([0])
		})

		it("should save the total again when the skip is undone", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.ADD_REST_SECONDS_BUTTON)
			await advanceSeconds(30)
			press(IDS.SKIP_REST_BUTTON)
			await advanceSeconds(2)
			press(IDS.UNDO_SKIP_BUTTON)

			await saveAndExit()

			expect(await getSavedRests()).toEqual([70])
		})

		it("should save the total when the skip is undone after the rest would have ended", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			await advanceSeconds(58)
			press(IDS.SKIP_REST_BUTTON)
			await advanceSeconds(3)
			press(IDS.UNDO_SKIP_BUTTON)
			expect(screen.queryByTestId(IDS.REST_PANEL)).toBeFalsy()

			await saveAndExit()

			expect(await getSavedRests()).toEqual([60])
		})

		it("should save the total when the rest is interrupted by another set or by leaving", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			await advanceSeconds(10)
			toggleSet("set-2")
			await advanceSeconds(10)

			await saveAndExit()

			expect(await getSavedRests()).toEqual([60, 60])
		})

		it("should save zero for the last pending set, without changing the interrupted rest", async () => {
			await seedAndRender([benchPress]) // rest: 90
			toggleSet("set-4")
			toggleSet("set-5")

			await finish()

			expect(await getSavedRests()).toEqual([90, 0])
		})

		it("should drop the rest of an unmarked set and use the new one", async () => {
			await seedAndRender([pushUp])
			toggleSet("set-1")
			press(IDS.ADD_REST_SECONDS_BUTTON)
			press(IDS.SKIP_REST_BUTTON)
			toggleSet("set-1")
			toggleSet("set-1")

			await saveAndExit()

			expect(await getSavedRests()).toEqual([60])
		})
	})

	describe("session timer", () => {
		beforeEach(() => {
			useFakeCountdownTimers()
		})

		afterEach(() => {
			jest.useRealTimers()
		})

		it("should count from the moment the screen was opened", async () => {
			await seedAndRender([pushUp])
			expectSessionTime("00:00")

			await advanceSeconds(75)

			expectSessionTime("01:15")
		})

		it("should include the time spent in background", async () => {
			await seedAndRender([pushUp])

			// Em segundo plano o relógio anda, mas o contador do JS não
			jest.setSystemTime(Date.now() + 10 * 60 * 1000)
			await advanceSeconds(1)

			expectSessionTime("10:01")
		})

		it("should show the hours from one hour on", async () => {
			await seedAndRender([pushUp])

			await advanceSeconds(59 * 60 + 59)
			expectSessionTime("59:59")

			await advanceSeconds(1)
			expectSessionTime("1:00:00")

			await advanceSeconds(3 * 60 + 9)
			expectSessionTime("1:03:09")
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

async function seedSessions(
	sessions: Omit<WorkoutSessionModel, "userId">[],
	userId = user.id,
) {
	await asTestableRepository(WorkoutSessionRepo).seed(
		sessions.map((session) => ({ ...session, userId })),
	)
}

// Fecha a tela e abre de novo, com o cache que ela deixou
function reopen() {
	screen.unmount()
	render(<WorkoutSession />)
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

function typeReps(setId: string, reps: string) {
	fireEvent.changeText(getInput(setId), reps)
}

// O gesto do iOS ou o botão físico do Android
function goBackNatively() {
	const [isPrevented, onPrevented] =
		jest.mocked(usePreventRemove).mock.calls.at(-1) ?? []
	expect(isPrevented).toBe(true)
	act(() => {
		onPrevented?.({ data: { action: { type: "GO_BACK" } } })
	})
}

function expectNativeBackAllowed() {
	expect(jest.mocked(usePreventRemove).mock.calls.at(-1)?.[0]).toBe(false)
}

// Os toques no mesmo act, antes de a tela renderizar o efeito do primeiro
function pressAtOnce(...testIDs: string[]) {
	act(() => testIDs.forEach(press))
}

function pressTwice(testID: string) {
	pressAtOnce(testID, testID)
}

// Segura a gravação até a função devolvida ser chamada
function holdSave({ shouldFail = false } = {}) {
	const createSession = WorkoutSessionRepo.createSession
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	jest.spyOn(WorkoutSessionRepo, "createSession").mockImplementationOnce(
		async (params) => {
			await released
			if (shouldFail) throw new Error("Falha simulada")
			return createSession(params)
		},
	)
	return release
}

// Segura a próxima busca da última sessão até a função devolvida ser chamada
function holdLastSession() {
	const getLastSessionByWorkout = WorkoutSessionRepo.getLastSessionByWorkout
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	jest.spyOn(WorkoutSessionRepo, "getLastSessionByWorkout").mockImplementationOnce(
		async (params) => {
			await released
			return getLastSessionByWorkout(params)
		},
	)
	return release
}

// O treino e os exercícios já chegaram: só falta a última sessão
async function waitForWorkoutToLoad() {
	await waitFor(() => expect(queryClient.isFetching()).toBe(1))
}

function expectSuggestions(suggestions: Record<string, string>) {
	Object.entries(suggestions).forEach(([setId, reps]) => {
		expect([setId, getInput(setId).props.placeholder]).toEqual([setId, reps])
	})
}

// O botão voltar do Android com um modal aberto
function requestCloseModal() {
	const openModal = screen
		.UNSAFE_getAllByType(RNModal)
		.find(({ props }) => props.visible)
	act(() => openModal?.props.onRequestClose())
}

function pressCloseIcon() {
	fireEvent.press(screen.getByRole("button", { name: "Fechar" }))
}

function pressOutsideModal() {
	fireEvent.press(screen.UNSAFE_getAllByType(TouchableWithoutFeedback)[0])
}

// Conta os elementos: imprimir o elemento na falha é lento e esgotaria o waitFor
async function waitForModalToClose(testID: string) {
	await waitFor(() => expect(screen.queryAllByTestId(testID).length).toBe(0))
}

// Para conferir que o modal não fechou: espera o tempo que ele levaria
async function waitForCloseAnimation() {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 300))
	})
}

async function waitForGoBack() {
	await waitFor(() => expect(mockBack).toHaveBeenCalledTimes(1))
}

async function saveAndExit() {
	press(IDS.GO_BACK_BUTTON)
	press(IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON)
	await waitForGoBack()
}

async function finish() {
	press(IDS.FINISH_BUTTON)
	await waitForGoBack()
}

async function seedWorkout(newWorkout: Omit<WorkoutModel, "userId">) {
	await asTestableRepository(WorkoutRepo).clear()
	await asTestableRepository(WorkoutRepo).seed([{ ...newWorkout, userId: user.id }])
}

function getSavedSessions() {
	return WorkoutSessionRepo.getSessionsByUser(user.id)
}

// Da sessão mais recente: as reps das séries de cada exercício
async function getSavedReps() {
	const [session] = await getSavedSessions()
	return session.exercises.map(({ sets }) => sets.map(({ reps }) => reps))
}

async function getSavedRests() {
	const [session] = await getSavedSessions()
	return session.exercises.flatMap(({ sets }) => sets.map(({ rest }) => rest))
}

function mockSaveFailure() {
	jest.spyOn(WorkoutSessionRepo, "createSession").mockRejectedValueOnce(
		new AppError({
			message: "Mensagem do repositório",
			property: "workoutSession",
			statusCode: 500,
		}),
	)
}

function expectToast(message: string) {
	expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(message)
}

function expectSessionTime(time: string) {
	expect(screen.getByTestId(IDS.SESSION_TIMER_VALUE).props.children).toBe(time)
}

function getPagerScrollEvent(page: number, layoutWidth?: number) {
	const { width, height } = Dimensions.get("window")
	return {
		nativeEvent: {
			contentOffset: { x: page * width, y: 0 },
			contentSize: { width: width * 3, height },
			layoutMeasurement: { width: layoutWidth ?? width, height },
		},
	}
}

function scrollPagerTo(page: number, layoutWidth?: number) {
	fireEvent.scroll(
		screen.getByTestId(IDS.EXERCISE_PAGER),
		getPagerScrollEvent(page, layoutWidth),
	)
}

function resizeWindow(width: number) {
	act(() => {
		Dimensions.set({
			window: { ...Dimensions.get("window"), width },
			screen: { ...Dimensions.get("screen"), width },
		})
	})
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
