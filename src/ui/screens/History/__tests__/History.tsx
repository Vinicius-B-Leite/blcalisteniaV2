import {
	act,
	asTestableRepository,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@/tests"
import { ReactElement, useEffect, useState } from "react"
import { AppState, AppStateStatus, Dimensions } from "react-native"
import { Router, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router"
import { History } from "../History"
import { HISTORY_SCREEN_TEST_IDS } from "../constants"
import { historyMocks } from "../__mocks__/historyMocks"
import { WorkoutList } from "../../WorkoutList/WorkoutList"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "../../WorkoutList/constants"
import { WorkoutSession } from "../../WorkoutSession/WorkoutSession"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../WorkoutSession/constants"
import { workoutSessionMocks } from "../../WorkoutSession/__mocks__/workoutSessionMocks"
import { AuthModel } from "@/domains/Auth"
import { WorkoutModel } from "@/domains/Workout"
import { HistoryDayStatus, WorkoutSessionModel } from "@/domains/WorkoutSession"
import { AppError } from "@/errors"
import { ImageStorageService } from "@/infra/services"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { AuthRepo } from "@/repos/Auth"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { WorkoutSessionRepo, workoutSessionQueryKeys } from "@/repos/WorkoutSession"
import { TOAST_MESSAGE_TEST_ID, TOAST_ROOT_TEST_ID } from "@/components/core/Toast"
import { workoutBannerUtils } from "@/utils"

// O mock global não tem o foco da tela
jest.mock("expo-router", () => ({
	useRouter: jest.fn(),
	useLocalSearchParams: jest.fn().mockReturnValue({}),
	useFocusEffect: jest.fn(),
}))

// Precisa de um NavigationContainer, que o customRender não tem. Só a sessão usa.
jest.mock("@react-navigation/native", () => ({
	...jest.requireActual("@react-navigation/native"),
	usePreventRemove: jest.fn(),
}))

const IDS = HISTORY_SCREEN_TEST_IDS
const TODAY = "2026-10-29"
const WINDOW_WIDTH = Dimensions.get("window").width
const LOAD_ERROR_MESSAGE = "Não foi possível carregar seu histórico."
const {
	now,
	userCreatedAt,
	workoutsCreatedAt,
	workoutA,
	workoutB,
	incompleteExercises,
	createSession,
} = historyMocks

// Só a data é falsa: com os timers reais, o waitFor e as animações seguem normais
const REAL_TIMERS: FakeableAPI[] = [
	"hrtime",
	"nextTick",
	"performance",
	"queueMicrotask",
	"requestAnimationFrame",
	"cancelAnimationFrame",
	"requestIdleCallback",
	"cancelIdleCallback",
	"setImmediate",
	"clearImmediate",
	"setInterval",
	"clearInterval",
	"setTimeout",
	"clearTimeout",
]

let user: AuthModel

const mockNavigate = jest.fn()
const mockSetParams = jest.fn()

describe("History Screen (Integration)", () => {
	beforeEach(async () => {
		jest.useFakeTimers({ now, doNotFake: REAL_TIMERS })
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await asTestableRepository(WorkoutSessionRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: jest.fn(),
			back: jest.fn(),
			navigate: mockNavigate,
			setParams: mockSetParams,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({})
		mockScreenFocus()
		mockAppState()
		await signInAt(userCreatedAt)
	})

	afterEach(() => {
		resizeWindow(WINDOW_WIDTH)
		jest.useRealTimers()
	})

	describe("day states", () => {
		const complete = (date: string) => createSession({ endDate: `${date}T10:00:00` })
		const incomplete = (date: string) =>
			createSession({ endDate: `${date}T10:00:00`, exercises: incompleteExercises })

		type DayCase = {
			name: string
			date: string
			workouts?: Omit<WorkoutModel, "userId">[]
			sessions: Omit<WorkoutSessionModel, "userId">[]
			status: HistoryDayStatus
			message: string
			label: string
			canChooseWorkout?: boolean
		}

		// 23 é sexta e 21 é quarta; hoje é quinta
		it.each<DayCase>([
			{
				name: "past complete",
				date: "2026-10-23",
				sessions: [complete("2026-10-23")],
				status: "complete",
				message: "Parabéns! Você completou o treino nesse dia.",
				label: "23 de outubro, treino completo",
			},
			{
				name: "past incomplete",
				date: "2026-10-23",
				sessions: [incomplete("2026-10-23")],
				status: "incomplete",
				message: "Você não completou o treino nesse dia.",
				label: "23 de outubro, treino incompleto",
			},
			{
				name: "past missed",
				date: "2026-10-23",
				sessions: [],
				status: "missed",
				message: "Você não treinou nesse dia.",
				label: "23 de outubro, treino não feito",
			},
			{
				name: "past unplanned",
				date: "2026-10-21",
				sessions: [],
				status: "unplanned",
				message: "Nenhum treino marcado para esse dia.",
				label: "21 de outubro, sem treino marcado",
			},
			{
				name: "today complete",
				date: TODAY,
				sessions: [complete(TODAY)],
				status: "complete",
				message: "Parabéns! Você completou o treino de hoje.",
				label: "hoje, 29 de outubro, treino completo",
			},
			{
				name: "today incomplete",
				date: TODAY,
				sessions: [incomplete(TODAY)],
				status: "incomplete",
				message: "Você ainda não completou o treino de hoje.",
				label: "hoje, 29 de outubro, treino incompleto",
			},
			{
				name: "today missed",
				date: TODAY,
				sessions: [],
				status: "missed",
				message: "Você ainda não começou o treino de hoje.",
				label: "hoje, 29 de outubro, treino não feito",
				canChooseWorkout: true,
			},
			{
				name: "today unplanned",
				date: TODAY,
				workouts: [workoutB],
				sessions: [],
				status: "unplanned",
				message: "Nenhum treino marcado para hoje.",
				label: "hoje, 29 de outubro, sem treino marcado",
				canChooseWorkout: true,
			},
		])(
			"should show a $name day",
			async ({
				date,
				workouts = [workoutA, workoutB],
				sessions,
				status,
				message,
				label,
				canChooseWorkout = false,
			}) => {
				await seedWorkouts(...workouts)
				await seedSessions(...sessions)
				await renderHistory()

				pressDay(date)

				expectSelectedDay(date)
				expectDot(date, status)
				expectMessage(message)
				expect(getDay(date).props.accessibilityLabel).toBe(label)
				expect(queryCards().length).toBe(sessions.length)
				expect(screen.queryAllByTestId(IDS.CHOOSE_WORKOUT_BUTTON).length).toBe(
					canChooseWorkout ? 1 : 0,
				)
			},
		)

		it("should count a workout other than the planned one", async () => {
			await seedWorkouts(workoutA)
			await seedSessions(
				createSession({ workoutId: workoutB.id, endDate: "2026-10-26T10:00:00" }),
			)

			await renderHistory()

			expectDot("2026-10-26", "complete")
		})

		it("should count a workout done on a day without a planned one", async () => {
			await seedWorkouts(workoutA)
			await seedSessions(
				createSession({
					endDate: "2026-10-21T10:00:00",
					exercises: incompleteExercises,
				}),
			)

			await renderHistory()

			expectDot("2026-10-21", "incomplete")
		})

		it("should be complete with one complete session, listing both from the last to end", async () => {
			await seedSessions(
				createSession({ title: "Manhã", endDate: "2026-10-20T08:00:00" }),
				createSession({
					title: "Noite",
					endDate: "2026-10-20T20:00:00",
					exercises: incompleteExercises,
				}),
				createSession({ title: "Tarde", endDate: "2026-10-20T14:00:00" }),
			)
			await renderHistory()

			pressDay("2026-10-20")

			expectDot("2026-10-20", "complete")
			expect(getTexts(IDS.SESSION_CARD_TITLE)).toEqual(["Noite", "Tarde", "Manhã"])
			queryCards().forEach((card) => expectOpen(card, true))
		})

		it("should only miss the days from the creation of the workout on", async () => {
			await seedWorkouts(workoutA)

			await renderHistory()

			expectDot("2026-10-08", "unplanned")
			expectDot("2026-10-12", "missed") // segunda em que o treino foi criado
			expectDot("2026-10-15", "missed")
		})

		it("should miss a planned workout even without exercises", async () => {
			await seedWorkouts(workoutB)
			expect((await WorkoutExerciseRepo.getExercisesByWorkout(workoutB.id)).length).toBe(0)

			await renderHistory()

			expectDot("2026-10-27", "missed")
		})

		it("should not miss the days of a workout of another user", async () => {
			await seedWorkouts(workoutA)
			await seedWorkoutsOf("other-user", workoutB)

			await renderHistory()

			expectDot("2026-10-26", "missed")
			expectDot("2026-10-27", "unplanned")
		})

		it("should count the session only on the day it ended, across months", async () => {
			await seedSessions(
				createSession({
					startDate: "2026-09-30T23:40:00",
					endDate: "2026-10-01T00:20:00",
				}),
			)
			await renderHistory()
			expectDot("2026-10-01", "complete")

			await swipeTo("2026-09")

			expectDot("2026-09-30", "unplanned")
		})

		it("should not show the session of another user", async () => {
			await asTestableRepository(WorkoutSessionRepo).seed([
				{ ...createSession({ endDate: "2026-10-21T10:00:00" }), userId: "other" },
			])

			await renderHistory()

			expectDot("2026-10-21", "unplanned")
		})
	})

	describe("session card", () => {
		it("should show what was done and what was left", async () => {
			await seedSessions(
				createSession({
					title: "Treino B",
					startDate: `${TODAY}T10:00:00`,
					endDate: `${TODAY}T10:15:00`,
					exercises: incompleteExercises,
				}),
			)

			await renderHistory()

			expect(getTexts(IDS.SESSION_CARD_TITLE)).toEqual(["Treino B"])
			expect(getTexts(IDS.SESSION_CARD_SUMMARY)).toEqual(["1/3 exercícios • 15min"])
			expect(getTexts(IDS.EXERCISE_NAME)).toEqual([
				"Flexão",
				"Paralelas",
				"Agachamento",
			])
			expect(getTexts(IDS.EXERCISE_REPS)).toEqual(["12 · 10 · 8 reps"])
			expect(getExerciseLabels()).toEqual([
				"Flexão, feito, 12, 10 e 8 repetições",
				"Paralelas, não feito",
				"Agachamento, não feito",
			])
		})

		it.each<{ exercises: [string, number[]][]; seconds: number; summary: string }>([
			{
				exercises: [
					["Barra fixa", [10]],
					["Remada", [8]],
					["Prancha", [1]],
				],
				seconds: 45 * 60,
				summary: "3 exercícios • 45min",
			},
			{
				exercises: [["Barra fixa", [10]]],
				seconds: 70,
				summary: "1 exercício • 1min 10s",
			},
		])(
			"should show '$summary'",
			async ({ exercises, seconds, summary }) => {
				const endDate = new Date(`${TODAY}T10:00:00`)
				await seedSessions({
					...createSession({ endDate: `${TODAY}T10:00:00`, exercises }),
					startDate: new Date(endDate.getTime() - seconds * 1000),
				})

				await renderHistory()

				expect(getTexts(IDS.SESSION_CARD_SUMMARY)).toEqual([summary])
			},
		)

		it("should collapse and open only the pressed card", async () => {
			await seedSessions(
				createSession({ endDate: `${TODAY}T08:00:00`, exercises: [["A", [1]]] }),
				createSession({ endDate: `${TODAY}T10:00:00`, exercises: [["B", [1]]] }),
			)
			await renderHistory()
			const [first, second] = queryCards()

			await toggleCard(first)

			expectOpen(first, false)
			expectOpen(second, true)
			expect(getTexts(IDS.EXERCISE_NAME)).toEqual(["A"])

			await toggleCard(first)

			expectOpen(first, true)
			expect(getTexts(IDS.EXERCISE_NAME)).toEqual(["B", "A"])
		})

		// O Jest não calcula o layout, então o que dá para conferir é a lista fora do fluxo.
		// Dentro dele, ela encolheria ao recolher e o card abriria de novo sem os exercícios
		it("should not let the collapse animation squeeze the exercises", async () => {
			await seedSessions(createSession({ endDate: `${TODAY}T08:00:00` }))
			await renderHistory()
			const list = screen.getByTestId(IDS.EXERCISE_LIST)

			fireEvent(list, "layout", { nativeEvent: { layout: { height: 36 } } })

			expect(list).toHaveStyle({ position: "absolute" })
		})

		it("should open the cards again when the day is opened again", async () => {
			await seedSessions(createSession({ endDate: `${TODAY}T08:00:00` }))
			await renderHistory()
			await toggleCard(queryCards()[0])

			pressDay("2026-10-21")
			pressDay(TODAY)

			expectOpen(queryCards()[0], true)
		})

		it("should show the saved photo, or the default image when its file is gone", async () => {
			const fileName = "workout-a_1735689600000.jpg"
			await seedSessions(
				createSession({ endDate: `${TODAY}T08:00:00`, imageUrl: fileName }),
			)
			await renderHistory()
			const getSource = () => screen.getByTestId(IDS.SESSION_CARD_IMAGE).props.source

			expect(getSource()).toEqual({ uri: ImageStorageService.getImagePath(fileName) })

			fireEvent(screen.getByTestId(IDS.SESSION_CARD_IMAGE), "error")

			expect(getSource()).toEqual(workoutBannerUtils.resolveWorkoutBanner())
		})

		it("should stay the same after the original workout is deleted", async () => {
			await seedWorkouts(workoutA)
			await seedSessions(
				createSession({
					title: workoutA.title,
					workoutId: workoutA.id,
					endDate: "2026-10-26T10:00:00",
				}),
			)
			await WorkoutRepo.deleteWorkout(workoutA.id)
			await renderHistory()

			pressDay("2026-10-26")

			expectDot("2026-10-26", "complete")
			expect(getTexts(IDS.SESSION_CARD_TITLE)).toEqual(["Treino A"])
			expectDot("2026-10-22", "unplanned")
		})
	})

	describe("calendar limits", () => {
		it("should block the future days", async () => {
			await seedWorkouts(workoutB)
			await renderHistory()

			pressDay("2026-10-30") // sexta, com treino marcado

			expectDisabled(IDS.DAY({ date: "2026-10-30" }), true)
			expectDisabled(IDS.DAY({ date: TODAY }), false)
			expect(getDay("2026-10-30").props.accessibilityLabel).toBe("30 de outubro")
			expectDot("2026-10-30", "unplanned")
			expectSelectedDay(TODAY)
		})

		it("should block the days before the creation of the user", async () => {
			await renderHistory()
			await swipeTo("2025-11")

			pressDay("2025-11-09")

			expectDisabled(IDS.DAY({ date: "2025-11-09" }), true)
			expectDisabled(IDS.DAY({ date: "2025-11-10" }), false)
			expectSelectedDay("2025-11-29")
		})

		it("should not swipe beyond the first and the current months", async () => {
			await renderHistory()

			await swipeTo("2026-11")
			expectMonth("Outubro 2026")

			await swipeTo("2025-11")
			await swipeTo("2025-10")
			expectMonth("Novembro 2025")
		})

		it("should block the same months, and the years around them, in the picker", async () => {
			await renderHistory()
			openMonthPicker()

			expectYear(2026)
			expectDisabled(IDS.MONTH_PICKER_NEXT_YEAR_BUTTON, true)
			expectDisabled(getMonthId("2026-10"), false)
			expectDisabled(getMonthId("2026-11"), true)

			press(IDS.MONTH_PICKER_PREVIOUS_YEAR_BUTTON)

			expectYear(2025)
			expectDisabled(IDS.MONTH_PICKER_PREVIOUS_YEAR_BUTTON, true)
			expectDisabled(IDS.MONTH_PICKER_NEXT_YEAR_BUTTON, false)
			expectDisabled(getMonthId("2025-11"), false)
			expectDisabled(getMonthId("2025-10"), true)
		})

		it("should have only today when the user was created today", async () => {
			await signInAt(now)

			await renderHistory()

			expectSelectedDay(TODAY)
			expectDisabled(IDS.DAY({ date: "2026-10-28" }), true)
			await swipeTo("2026-09")
			expectMonth("Outubro 2026")
		})
	})

	describe("month change", () => {
		it.each([
			{ today: "2026-10-17", month: "2026-09", selected: "2026-09-17" },
			{ today: "2026-10-31", month: "2026-09", selected: "2026-09-30" },
			{ today: "2026-03-30", month: "2026-02", selected: "2026-02-28" },
		])(
			"should select $selected when opening $month on $today",
			async ({ today, month, selected }) => {
				jest.setSystemTime(new Date(`${today}T15:00:00`))
				await renderHistory(today)

				await swipeTo(month)

				expectSelectedDay(selected)
			},
		)

		it("should select the first available day when the same number is blocked", async () => {
			await signInAt(new Date("2026-12-17T12:00:00"))
			jest.setSystemTime(new Date("2027-01-01T15:00:00"))
			await renderHistory("2027-01-01")
			expectMonth("Janeiro 2027")

			await swipeTo("2026-12", new Date("2026-12-17T12:00:00"))

			expectMonth("Dezembro 2026")
			expectSelectedDay("2026-12-17")
		})

		it("should select today when going back to the current month", async () => {
			await renderHistory()
			pressDay("2026-10-12")
			await swipeTo("2026-09")

			await swipeTo("2026-10")

			expectSelectedDay(TODAY)
		})

		it("should keep the open day when the swipe is given up halfway", async () => {
			await renderHistory()
			pressDay("2026-10-12")

			beginSwipe()
			scrollTo("2026-09")
			scrollTo("2026-10")
			await endSwipe()

			expectSelectedDay("2026-10-12")
		})

		// Como ao dobrar o aparelho: a rolagem do sistema vem antes de a tela saber a largura
		it("should keep the open month when the window changes its width", async () => {
			await renderHistory()
			await swipeTo("2026-09")
			pressDay("2026-09-15")

			scrollTo("2026-04", { layoutWidth: 1200 })
			expectSelectedDay("2026-09-15")
			resizeWindow(1200)

			expectMonth("Setembro 2026")
			expectSelectedDay("2026-09-15")
			expect(screen.getByTestId(IDS.CALENDAR_PAGER).props.contentOffset.x).toBe(
				getPage("2026-09") * 1200,
			)

			await swipeTo("2026-10")

			expectMonth("Outubro 2026")
		})

		it("should open the month picked in the modal and close it", async () => {
			await renderHistory()
			openMonthPicker()

			press(IDS.MONTH_PICKER_PREVIOUS_YEAR_BUTTON)
			press(getMonthId("2025-12"))
			await waitForLoad()

			expect(screen.queryByTestId(IDS.MONTH_PICKER)).toBeNull()
			expectMonth("Dezembro 2025")
			expectSelectedDay("2025-12-29")
		})

		it("should mark the open month in the picker, and only close when it is picked", async () => {
			await renderHistory()
			pressDay("2026-10-12")
			openMonthPicker()
			expect(
				screen.getByTestId(getMonthId("2026-10")).props.accessibilityState.selected,
			).toBe(true)

			press(getMonthId("2026-10"))

			expect(screen.queryByTestId(IDS.MONTH_PICKER)).toBeNull()
			expectSelectedDay("2026-10-12")
		})

		it("should start the picker on the year of the open month every time", async () => {
			await renderHistory()
			openMonthPicker()
			press(IDS.MONTH_PICKER_PREVIOUS_YEAR_BUTTON)
			press(getMonthId("2025-12"))
			await waitForLoad()

			openMonthPicker()

			expectYear(2025)
		})

		it("should announce that the month name opens the choice", async () => {
			await renderHistory()

			const { accessibilityRole, accessibilityLabel } = screen.getByTestId(
				IDS.MONTH_NAME_BUTTON,
			).props
			expect(accessibilityRole).toBe("button")
			expect(accessibilityLabel).toBe("Outubro de 2026, escolher mês e ano")
		})

		// A quantidade de dias por linha também mostra que a semana começa no domingo
		it.each([
			{ today: "2026-02-28", weeks: [7, 7, 7, 7] },
			{ today: "2026-10-31", weeks: [3, 7, 7, 7, 7] },
			{ today: "2026-08-31", weeks: [1, 7, 7, 7, 7, 2] },
			{ today: "2026-12-31", weeks: [5, 7, 7, 7, 5] },
		])("should split the month of $today in weeks", async ({ today, weeks }) => {
			jest.setSystemTime(new Date(`${today}T15:00:00`))

			await renderHistory(today)

			expect(
				screen
					.getAllByTestId(IDS.CALENDAR_WEEK)
					.map((week) => within(week).getAllByRole("button").length),
			).toEqual(weeks)
		})
	})

	describe("navigation", () => {
		it("should open the workouts without asking for the create modal", async () => {
			await renderHistory()

			press(IDS.CHOOSE_WORKOUT_BUTTON)

			expect(mockNavigate).toHaveBeenCalledTimes(1)
			expect(mockNavigate).toHaveBeenCalledWith("/(application)/(tabs)/workout")
		})

		it("should select today once each time the Home asks for it", async () => {
			const askForToday = mockRouteParams()
			await renderHistory()
			await swipeTo("2026-09")

			askForToday()
			await waitForLoad()

			expectMonth("Outubro 2026")
			expectSelectedDay(TODAY)
			expect(mockSetParams).toHaveBeenCalledTimes(1)
			expect(mockSetParams).toHaveBeenCalledWith({ showToday: undefined })

			pressDay("2026-10-12")
			askForToday()

			expectSelectedDay(TODAY)
		})

		it("should select the new today when the Home asks for it after midnight", async () => {
			const askForToday = mockRouteParams()
			await renderHistory()
			jest.setSystemTime(new Date("2026-10-30T00:10:00"))

			askForToday()

			expectSelectedDay("2026-10-30")
		})

		it("should keep the open day when coming back from another tab", async () => {
			await renderHistory()
			await swipeTo("2026-09")
			pressDay("2026-09-15")

			leaveScreen()
			await focusScreen()

			expectMonth("Setembro 2026")
			expectSelectedDay("2026-09-15")
		})
	})

	describe("loading and error", () => {
		it("should show the calendar, without dots, and a skeleton on the first load", async () => {
			await seedWorkouts(workoutA)
			const release = holdLoad()
			render(<History />)
			await waitFor(() => expectLoads(1))

			expectMonth("Outubro 2026")
			expect(getDay(TODAY).props.accessibilityLabel).toBe("hoje, 29 de outubro")
			expectDot("2026-10-26", "unplanned")
			expect(screen.getByTestId(IDS.LOADING_STATE)).toBeTruthy()
			expect(screen.queryByTestId(IDS.DAY_MESSAGE)).toBeNull()

			await release()

			expectDot("2026-10-26", "missed")
			expect(screen.queryByTestId(IDS.LOADING_STATE)).toBeNull()
		})

		it("should show the error in place of the day, still changing months", async () => {
			await seedWorkouts(workoutA)
			mockLoadFailure()
			render(<History />)

			expect(await screen.findByTestId(IDS.LOAD_ERROR)).toHaveTextContent(
				LOAD_ERROR_MESSAGE,
				{ exact: false },
			)
			expect(screen.queryByTestId(IDS.DAY_MESSAGE)).toBeNull()
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeNull()
			expectDot("2026-10-26", "unplanned")

			await swipeTo("2026-09")

			expectMonth("Setembro 2026")
			expect(screen.queryByTestId(IDS.LOAD_ERROR)).toBeNull()
		})

		it("should show the error when only the planned days cannot be read", async () => {
			jest.spyOn(WorkoutRepo, "getWorkoutSchedules").mockRejectedValueOnce(
				new Error("Falha simulada"),
			)
			render(<History />)

			expect(await screen.findByTestId(IDS.LOAD_ERROR)).toBeTruthy()
		})

		it("should go back to the skeleton and recover when trying again", async () => {
			await seedWorkouts(workoutA)
			mockLoadFailure()
			render(<History />)
			await screen.findByTestId(IDS.LOAD_ERROR)
			const release = holdLoad()

			press(IDS.TRY_AGAIN_BUTTON)

			expect(await screen.findByTestId(IDS.LOADING_STATE)).toBeTruthy()
			expect(screen.queryByTestId(IDS.LOAD_ERROR)).toBeNull()

			await release()

			expectDot("2026-10-26", "missed")
			expect(screen.getByTestId(IDS.DAY_MESSAGE)).toBeTruthy()
		})

		it("should warn and keep the data when an update fails, then try again", async () => {
			await seedWorkouts(workoutA)
			await renderHistory()
			await seedSessions(createSession({ endDate: `${TODAY}T10:00:00` }))
			mockLoadFailure()

			advanceMinutes(6)
			await focusScreen()

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				LOAD_ERROR_MESSAGE,
			)
			expect(screen.queryByTestId(IDS.LOAD_ERROR)).toBeNull()
			expectDot(TODAY, "missed")

			await focusScreen()

			await waitFor(() => expectDot(TODAY, "complete"))
		})

		it("should not warn over another screen", async () => {
			await renderWith(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
			mockLoadFailure()

			leaveScreen()
			await createThursdayWorkout()
			await waitForUpdateFailure()

			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeNull()
		})
	})

	describe("update", () => {
		it("should load again when the screen is opened only after 5 minutes", async () => {
			await renderHistory()
			await seedWorkouts(workoutA)
			spyOnLoad()

			leaveScreen()
			advanceMinutes(4)
			await focusScreen()
			expectLoads(0)

			leaveScreen()
			advanceMinutes(2)
			await focusScreen()
			expectLoads(1)
			await waitFor(() => expectDot(TODAY, "missed"))
		})

		it("should load again when the app comes back only after 5 minutes", async () => {
			await renderHistory()
			spyOnLoad()

			await sendAppToBackgroundFor(4)
			expectLoads(0)

			await sendAppToBackgroundFor(2)
			expectLoads(1)
		})

		it("should not load a month already seen", async () => {
			await seedWorkouts(workoutA)
			await renderHistory()
			await swipeTo("2026-09")
			spyOnLoad()

			beginSwipe()
			scrollTo("2026-10")

			expectDot("2026-10-26", "missed")
			expect(screen.queryByTestId(IDS.LOADING_STATE)).toBeNull()
			expectLoads(0)
		})

		it("should move today only when the screen is opened, keeping the open day", async () => {
			await renderHistory()
			jest.setSystemTime(new Date("2026-10-30T00:02:00"))
			pressDay("2026-10-28")
			expectDisabled(IDS.DAY({ date: "2026-10-30" }), true)

			leaveScreen()
			await focusScreen()

			expectSelectedDay("2026-10-28")
			expectDisabled(IDS.DAY({ date: "2026-10-30" }), false)
			expect(getDay("2026-10-30").props.accessibilityLabel).toContain("hoje")
			expect(getDay(TODAY).props.accessibilityLabel).not.toContain("hoje")
		})

		// Como no app, o Histórico continua montado enquanto a pessoa usa a outra tela
		it("should show a workout just created for today", async () => {
			await renderWith(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
			expectDot(TODAY, "unplanned")

			await createThursdayWorkout()

			await waitFor(() => expectDot(TODAY, "missed"))
		})

		it("should stop missing the days of a deleted workout", async () => {
			await seedWorkouts(workoutA)
			await renderWith(<WorkoutList />)
			expectDot("2026-10-26", "missed")

			const { DELETE_BUTTON } = WORKOUT_LIST_SCREEN_TEST_IDS
			fireEvent.press(await screen.findByTestId(DELETE_BUTTON({ id: workoutA.id })))
			fireEvent.press(await screen.findByTestId(DELETE_BUTTON({ id: "confirm" })))

			await waitFor(() => expectDot("2026-10-26", "unplanned"))
		})

		it("should show the session just saved, with the exercises left behind", async () => {
			const { workout, singleSetExercise, exercisesWithSets } = workoutSessionMocks
			await seedWorkouts(workout)
			await asTestableRepository(WorkoutExerciseRepo).seed([
				singleSetExercise,
				exercisesWithSets[0],
			])
			jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId: workout.id })
			await renderWith(<WorkoutSession />)

			await finishFirstSetAndLeave(singleSetExercise.sets[0].id)

			await waitFor(() => expectDot(TODAY, "incomplete"))
			expect(getExerciseLabels()).toEqual([
				"Prancha, feito, 10 repetições",
				"Flexão de braço, não feito",
			])
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

async function signInAt(date: Date) {
	await runAt(date, async () => {
		user = await AuthRepo.signInAnonymous({ name: "Test User" })
	})
}

async function seedWorkouts(...workouts: Omit<WorkoutModel, "userId">[]) {
	await seedWorkoutsOf(user.id, ...workouts)
}

async function seedWorkoutsOf(
	userId: string,
	...workouts: Omit<WorkoutModel, "userId">[]
) {
	await runAt(workoutsCreatedAt, () =>
		asTestableRepository(WorkoutRepo).seed(
			workouts.map((workout) => ({ ...workout, userId })),
		),
	)
}

// A data de criação é a do relógio no momento em que o registro entra
async function runAt(date: Date, action: () => Promise<void>) {
	const currentDate = new Date()
	jest.setSystemTime(date)
	await action()
	jest.setSystemTime(currentDate)
}

async function seedSessions(...sessions: Omit<WorkoutSessionModel, "userId">[]) {
	await asTestableRepository(WorkoutSessionRepo).seed(
		sessions.map((session) => ({ ...session, userId: user.id })),
	)
}

async function renderHistory(today = TODAY) {
	render(<History />)
	await waitForLoad()
	expectSelectedDay(today)
}

// Com outra tela aberta ao mesmo tempo, como as abas ficam no app
async function renderWith(otherScreen: ReactElement) {
	render(
		<>
			<History />
			{otherScreen}
		</>,
	)
	await waitForLoad()
}

async function waitForLoad() {
	await screen.findByTestId(IDS.DAY_MESSAGE)
}

function press(testID: string) {
	fireEvent.press(screen.getByTestId(testID))
}

function getDay(date: string) {
	return screen.getByTestId(IDS.DAY({ date }))
}

function pressDay(date: string) {
	press(IDS.DAY({ date }))
}

function getMonthId(month: string) {
	return IDS.MONTH_PICKER_MONTH({ month })
}

function openMonthPicker() {
	press(IDS.MONTH_NAME_BUTTON)
}

function queryCards() {
	return screen.queryAllByTestId(IDS.SESSION_CARD)
}

type Card = ReturnType<typeof queryCards>[number]

async function toggleCard(card: Card) {
	await act(async () => {
		fireEvent.press(within(card).getByTestId(IDS.SESSION_CARD_TOGGLE))
	})
}

function getTexts(testID: string) {
	return screen.getAllByTestId(testID).map((text) => text.props.children)
}

function getExerciseLabels() {
	return screen
		.getAllByTestId(IDS.EXERCISE)
		.map((exercise) => exercise.props.accessibilityLabel)
}

// Recolhida, a lista some das buscas porque some para o leitor de tela
function expectOpen(card: Card, isOpen: boolean) {
	const toggle = within(card).getByTestId(IDS.SESSION_CARD_TOGGLE)
	expect(toggle.props.accessibilityValue.text).toBe(isOpen ? "aberto" : "recolhido")
	expect(within(card).queryAllByTestId(IDS.EXERCISE).length > 0).toBe(isOpen)
}

function expectSelectedDay(date: string) {
	const selected = screen
		.getAllByTestId(/^history-screen-day-\d{4}-\d{2}-\d{2}$/)
		.filter(({ props }) => props.accessibilityState.selected)
		.map(({ props }) => props.testID)
	expect(selected).toEqual([IDS.DAY({ date })])
}

function expectDot(date: string, expected: HistoryDayStatus) {
	const statuses = (["complete", "incomplete", "missed", "unplanned"] as const).filter(
		(status) => screen.queryByTestId(IDS.DAY_DOT({ date, status })),
	)
	expect([date, statuses]).toEqual([date, expected === "unplanned" ? [] : [expected]])
}

function expectMessage(message: string) {
	expect(screen.getByTestId(IDS.DAY_MESSAGE).props.children).toBe(message)
}

function expectMonth(name: string) {
	expect(screen.getByTestId(IDS.MONTH_NAME).props.children).toBe(name)
}

function expectYear(year: number) {
	expect(screen.getByTestId(IDS.MONTH_PICKER_YEAR).props.children).toBe(year)
}

function expectDisabled(testID: string, isDisabled: boolean) {
	expect(!!screen.getByTestId(testID).props.accessibilityState?.disabled).toBe(
		isDisabled,
	)
}

// As páginas vão do mês em que o usuário foi criado até o atual
function getPage(month: string, firstMonth = userCreatedAt) {
	const [year, monthNumber] = month.split("-").map(Number)
	return (year - firstMonth.getFullYear()) * 12 + monthNumber - 1 - firstMonth.getMonth()
}

type ScrollOptions = { firstMonth?: Date; layoutWidth?: number }

function scrollTo(month: string, { firstMonth, layoutWidth }: ScrollOptions = {}) {
	const { width, height } = Dimensions.get("window")

	fireEvent.scroll(screen.getByTestId(IDS.CALENDAR_PAGER), {
		nativeEvent: {
			contentOffset: { x: getPage(month, firstMonth) * width, y: 0 },
			contentSize: { width: width * 12, height },
			layoutMeasurement: { width: layoutWidth ?? width, height },
		},
	})
}

function resizeWindow(width: number) {
	act(() => {
		Dimensions.set({
			window: { ...Dimensions.get("window"), width },
			screen: { ...Dimensions.get("screen"), width },
		})
	})
}

function beginSwipe() {
	fireEvent(screen.getByTestId(IDS.CALENDAR_PAGER), "scrollBeginDrag")
}

async function endSwipe() {
	fireEvent(screen.getByTestId(IDS.CALENDAR_PAGER), "momentumScrollEnd")
	await waitForLoad()
}

async function swipeTo(month: string, firstMonth?: Date) {
	beginSwipe()
	scrollTo(month, { firstMonth })
	await endSwipe()
}

// Como no app, o parâmetro fica na aba até a tela limpar
function mockRouteParams() {
	let setRouteParams: (params: { showToday?: string }) => void = () => {}
	jest.mocked(useLocalSearchParams).mockImplementation(() => {
		const [params, setParams] = useState<{ showToday?: string }>({})
		setRouteParams = setParams
		return params
	})
	mockSetParams.mockImplementation((params) => setRouteParams(params))

	return () => act(() => setRouteParams({ showToday: "true" }))
}

function advanceMinutes(minutes: number) {
	jest.setSystemTime(Date.now() + minutes * 60 * 1000)
}

// Como no app, o efeito roda ao abrir a tela e é desfeito ao sair dela
let focus = () => {}
let blur = () => {}

function mockScreenFocus() {
	jest.mocked(useFocusEffect).mockImplementation((effect) => {
		useEffect(() => {
			focus = () => {
				blur()
				const cleanup = effect()
				blur = () => {
					cleanup?.()
					blur = () => {}
				}
			}
			focus()
			return () => blur()
		}, [effect])
	})
}

function leaveScreen() {
	act(() => blur())
}

async function focusScreen() {
	await act(async () => focus())
}

const appStateListeners = new Set<(state: AppStateStatus) => void>()

function mockAppState() {
	appStateListeners.clear()
	jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
		appStateListeners.add(listener)
		return { remove: () => appStateListeners.delete(listener) }
	})
}

async function setAppState(state: AppStateStatus) {
	await act(async () => appStateListeners.forEach((listener) => listener(state)))
}

async function sendAppToBackgroundFor(minutes: number) {
	await setAppState("background")
	advanceMinutes(minutes)
	await setAppState("active")
}

function spyOnLoad() {
	return jest.spyOn(WorkoutSessionRepo, "getSessionsEndedBetween").mockClear()
}

function expectLoads(count: number) {
	expect(WorkoutSessionRepo.getSessionsEndedBetween).toHaveBeenCalledTimes(count)
}

// Segura a próxima carga até a função devolvida ser chamada
function holdLoad() {
	const load = WorkoutSessionRepo.getSessionsEndedBetween
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	spyOnLoad().mockImplementationOnce(async (params) => {
		await released
		return load(params)
	})
	return async () => {
		await act(async () => release())
		await waitForLoad()
	}
}

function mockLoadFailure() {
	spyOnLoad().mockRejectedValueOnce(
		new AppError({
			message: "Mensagem do repositório",
			property: "workoutSession",
			statusCode: 500,
		}),
	)
}

// Sem aviso na tela, só o cache diz que a atualização já falhou
async function waitForUpdateFailure() {
	await waitFor(() =>
		expect(
			queryClient.getQueryCache().findAll({
				queryKey: [workoutSessionQueryKeys.history],
				predicate: ({ state }) => state.status === "error",
			}).length,
		).toBe(1),
	)
}

async function createThursdayWorkout() {
	const emptyState = within(screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE))
	fireEvent.press(emptyState.getByText("Criar treino"))

	fireEvent.changeText(await screen.findByPlaceholderText("Treino X"), "Treino de quinta")
	fireEvent.changeText(screen.getByPlaceholderText("Treino de costas"), "Força")
	fireEvent.press(screen.getByText("Mobilidade"))
	fireEvent.press(screen.getAllByText("Q")[1])

	// A validação do formulário é assíncrona
	await waitFor(() => expect(screen.getByText("Criar")).toBeEnabled())
	fireEvent.press(screen.getByText("Criar"))
}

async function finishFirstSetAndLeave(setId: string) {
	const SESSION_IDS = WORKOUT_SESSION_SCREEN_TEST_IDS
	fireEvent.changeText(
		await screen.findByTestId(SESSION_IDS.SET_ITEM_INPUT({ id: setId })),
		"10",
	)
	fireEvent.press(screen.getByTestId(SESSION_IDS.SET_ITEM_CHECK_BUTTON({ id: setId })))
	fireEvent.press(screen.getByTestId(SESSION_IDS.GO_BACK_BUTTON))
	fireEvent.press(screen.getByTestId(SESSION_IDS.EXIT_CONFIRMATION_CONFIRM_BUTTON))
}
