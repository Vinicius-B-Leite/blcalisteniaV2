import {
	act,
	asTestableRepository,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@/tests"
import { useEffect } from "react"
import { AppState, AppStateStatus, ScrollView, StyleSheet } from "react-native"
import { Router, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router"
import { HomeScreen } from "../Home"
import { HOME_SCREEN_TEST_IDS } from "../constants"
import { homeMocks } from "../__mocks__/homeMocks"
import { WorkoutDetail } from "../../WorkoutDetail/WorkoutDetail"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../../WorkoutDetail/constants"
import { WorkoutList } from "../../WorkoutList/WorkoutList"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "../../WorkoutList/constants"
import { WorkoutSession } from "../../WorkoutSession/WorkoutSession"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../WorkoutSession/constants"
import { workoutSessionMocks } from "../../WorkoutSession/__mocks__/workoutSessionMocks"
import { AuthModel, GUEST_NAME } from "@/domains/Auth"
import { TodayWorkoutModel, WorkoutModel } from "@/domains/Workout"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"
import { AppError } from "@/errors"
import { AuthRepo } from "@/repos/Auth"
import { WorkoutRepo, workoutQueryKeys } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { WorkoutSessionRepo } from "@/repos/WorkoutSession"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { IconEdit } from "@/components/core/Icon/components/IconEdit"
import { IconUser } from "@/components/core/Icon/components/IconUser"
import { TOAST_MESSAGE_TEST_ID, TOAST_ROOT_TEST_ID } from "@/components/core/Toast"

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

const IDS = HOME_SCREEN_TEST_IDS
const LOAD_ERROR_MESSAGE = "Não foi possível carregar seu treino de hoje"
const {
	now,
	wednesdayWorkout,
	newerWednesdayWorkout,
	thursdayWorkout,
	otherDaysWorkouts,
	todaySession,
	createSessionExercises,
	blogArticles,
} = homeMocks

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

const mockPush = jest.fn()
const mockNavigate = jest.fn()

describe("Home Screen (Integration)", () => {
	beforeEach(async () => {
		jest.useFakeTimers({ now, doNotFake: REAL_TIMERS })
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await asTestableRepository(WorkoutSessionRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			navigate: mockNavigate,
			back: jest.fn(),
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({})
		mockScreenFocus()
		mockAppState()
		user = await AuthRepo.signInAnonymous({ name: "Test User" })
	})

	afterEach(() => {
		jest.useRealTimers()
	})

	it("should greet by the first name", async () => {
		await renderHome("no-workout")

		expect(screen.getByTestId(IDS.GREETING)).toHaveTextContent("Olá, Test!")
	})

	it("should greet without a name when the user has not informed one", async () => {
		await AuthRepo.signInAnonymous({ name: GUEST_NAME })

		await renderHome("no-workout")

		expect(screen.getByTestId(IDS.GREETING)).toHaveTextContent("Olá!")
	})

	describe("avatar", () => {
		it.each([
			["Matheus Nascimento", "MN"],
			["Maria Clara da Silva", "MS"],
			["matheus", "MA"],
			["Érica D'Ávila", "ÉD"],
			["Ana-Clara", "AN"],
			["E\u0301rica  Sa\u0301", "E\u0301S"], // acento separado da letra e espaço repetido
			["A", "A"],
		])("should show the initials of %s", async (name, initials) => {
			await AuthRepo.signInAnonymous({ name })

			await renderHome("no-workout")

			expect(getAvatar()).toHaveTextContent(initials, { exact: true })
			expect(within(getAvatar()).UNSAFE_queryByType(IconUser)).toBeNull()
		})

		it.each([
			["has not informed a name", GUEST_NAME],
			["has a name without letters", "-"],
		])("should show an icon when the user %s", async (_, name) => {
			await AuthRepo.signInAnonymous({ name })

			await renderHome("no-workout")

			expect(getAvatar()).toHaveTextContent(/^$/)
			expect(within(getAvatar()).UNSAFE_getByType(IconUser)).toBeTruthy()
		})
	})

	// O sino apagava todos os dados com um toque
	it("should have nothing to press in the header", async () => {
		await renderHome("no-workout")

		expect(
			within(screen.getByTestId(IDS.HEADER)).queryAllByRole("button").length,
		).toBe(0)
	})

	describe("no workout for today", () => {
		it("should offer to create a workout when there is none", async () => {
			await renderHome("no-workout")

			expectOption("duration", "0min")
			expectOption("create-workout", "Criar treino")
		})

		it("should offer to create a workout when the existing ones are for other days", async () => {
			await seedWorkouts(thursdayWorkout)

			await renderHome("no-workout")
		})

		it("should not offer the workout of another user", async () => {
			await asTestableRepository(WorkoutRepo).seed([
				{ ...wednesdayWorkout, userId: "other-user" },
			])

			await renderHome("no-workout")
		})

		it("should open the workouts tab asking for the create modal", async () => {
			await renderHome("no-workout")

			pressOption("create-workout")

			expect(mockNavigate).toHaveBeenCalledTimes(1)
			expect(mockNavigate).toHaveBeenCalledWith({
				pathname: "/(application)/(tabs)/workout",
				params: { openCreateModal: "true" },
			})
		})
	})

	describe("workout not started", () => {
		it("should open the details of the workout of today, even without exercises", async () => {
			await seedWorkouts(thursdayWorkout, wednesdayWorkout)

			await renderHome("not-started")

			expectOption("duration", "0min")
			expectOption("start-workout", "Iniciar treino")
			expectStartsWorkout(wednesdayWorkout.id)
		})

		it("should use the last created when there is more than one for today", async () => {
			await seedWorkouts(wednesdayWorkout, newerWednesdayWorkout, thursdayWorkout)

			await renderHome("not-started")

			expectStartsWorkout(newerWednesdayWorkout.id)
		})

		it("should find the workout of today beyond the first page of the list", async () => {
			await seedWorkouts(...otherDaysWorkouts, wednesdayWorkout)

			await renderHome("not-started")

			expectStartsWorkout(wednesdayWorkout.id)
		})
	})

	describe("already trained today", () => {
		it("should show the finished session instead of the workout of today", async () => {
			await seedWorkouts(wednesdayWorkout)
			await seedSessions({})

			await renderHome("finished")

			expectOption("duration", "50min")
			expectOption("exercises", "5/5 exercícios")
			expectOption("details", "Ver detalhes")
			expect(screen.queryByTestId(getOptionId("start-workout"))).toBeNull()
		})

		it("should show the session that ended last, whatever started last", async () => {
			await seedSessions(
				{
					id: "ended-last",
					startDate: new Date("2026-03-11T08:00:00"),
					endDate: new Date("2026-03-11T12:00:00"),
				},
				{
					id: "started-last",
					startDate: new Date("2026-03-11T09:00:00"),
					endDate: new Date("2026-03-11T09:30:00"),
				},
			)

			await renderHome("finished")

			expectOption("duration", "4h")
		})

		it("should count a session that started yesterday and ended today", async () => {
			await seedSessions({
				startDate: new Date("2026-03-10T23:40:00"),
				endDate: new Date("2026-03-11T00:20:00"),
			})

			await renderHome("finished")

			expectOption("duration", "40min")
		})

		it("should not count a session that ended yesterday", async () => {
			await seedSessions({
				startDate: new Date("2026-03-10T23:00:00"),
				endDate: new Date("2026-03-10T23:59:59.999"),
			})

			await renderHome("no-workout")
		})

		it("should not count a session of another user", async () => {
			await seedSessions({ userId: "other-user" })

			await renderHome("no-workout")
		})

		it.each([
			{ done: 5, planned: 5, label: "5/5 exercícios" },
			{ done: 3, planned: 5, label: "3/5 exercícios" },
			{ done: 1, planned: 5, label: "1/5 exercícios" },
			{ done: 1, planned: 1, label: "1/1 exercício" },
			{ done: 5, planned: null, label: "5 exercícios" },
			{ done: 1, planned: null, label: "1 exercício" },
		])(
			"should show '$label' for $done done of $planned planned",
			async ({ done, planned, label }) => {
				await seedSessions({
					exercises: createSessionExercises(done),
					plannedExercisesCount: planned,
				})

				await renderHome("finished")

				expectOption("exercises", label)
			},
		)

		it.each([
			{ seconds: 40, label: "40s" },
			{ seconds: 59.9, label: "59s" },
			{ seconds: 60, label: "1min" },
			{ seconds: 70, label: "1min 10s" },
			{ seconds: 3599, label: "59min 59s" },
			{ seconds: 3600, label: "1h" },
			{ seconds: 3630, label: "1h" },
			{ seconds: 3719, label: "1h 1min" },
		])("should show $seconds seconds as '$label'", async ({ seconds, label }) => {
			const { startDate } = todaySession
			await seedSessions({
				endDate: new Date(startDate.getTime() + seconds * 1000),
			})

			await renderHome("finished")

			expectOption("duration", label)
		})

		it("should not count the exercises saved without a done set", async () => {
			await seedSessions({
				exercises: createSessionExercises(3, 1),
				plannedExercisesCount: 3,
			})

			await renderHome("finished")

			expectOption("exercises", "1/3 exercícios")
		})

		it("should open the history asking for today, from an option announced as a button", async () => {
			await seedSessions({})
			await renderHome("finished")

			pressOption("details")

			expect(mockNavigate).toHaveBeenCalledTimes(1)
			expect(mockNavigate).toHaveBeenCalledWith({
				pathname: "/(application)/(tabs)/history",
				params: { showToday: "true" },
			})
			expect(
				screen.getByTestId(getOptionId("details")).props.accessibilityRole,
			).toBe("button")
		})
	})

	describe("week days", () => {
		it.each([
			{
				name: "middle of the month",
				today: "2026-03-11",
				week: [8, 9, 10, 11, 12, 13, 14],
			},
			{
				name: "end of the month",
				today: "2026-03-31",
				week: [29, 30, 31, 1, 2, 3, 4],
			},
			{
				name: "start of the month",
				today: "2026-04-01",
				week: [29, 30, 31, 1, 2, 3, 4],
			},
			{
				name: "end of the year",
				today: "2026-12-30",
				week: [27, 28, 29, 30, 31, 1, 2],
			},
			{
				name: "sunday",
				today: "2026-03-08",
				week: [8, 9, 10, 11, 12, 13, 14],
			},
			{
				name: "saturday",
				today: "2026-03-14",
				week: [8, 9, 10, 11, 12, 13, 14],
			},
		])("should show the current week at the $name", async ({ today, week }) => {
			const date = new Date(`${today}T15:00:00`)
			jest.setSystemTime(date)

			await renderHome("no-workout")

			expect(getWeekNumbers()).toEqual(week)
			expect(getCurrentDayNumber()).toBe(date.getDate())
		})

		it("should keep the day of the data after midnight, until the cache expires", async () => {
			jest.setSystemTime(new Date("2026-03-11T23:58:00"))
			await seedWorkouts(wednesdayWorkout, thursdayWorkout)
			await renderHome("not-started")

			jest.setSystemTime(new Date("2026-03-12T00:01:00"))
			await focusScreen()

			expect(getCurrentDayNumber()).toBe(11)
			expectStartsWorkout(wednesdayWorkout.id)

			jest.setSystemTime(new Date("2026-03-12T00:04:00"))
			await focusScreen()

			await waitFor(() => expect(getCurrentDayNumber()).toBe(12))
			expectStartsWorkout(thursdayWorkout.id)
		})

		it("should keep the week of the data when the update of the new week fails", async () => {
			jest.setSystemTime(new Date("2026-03-14T23:58:00"))
			await renderHome("no-workout")
			mockLoadFailure()

			jest.setSystemTime(new Date("2026-03-15T00:04:00"))
			await focusScreen()
			await expectLoadErrorToast()

			expect(getWeekNumbers()).toEqual([8, 9, 10, 11, 12, 13, 14])
			expect(getCurrentDayNumber()).toBe(14)

			await focusScreen()

			await waitFor(() => expect(getCurrentDayNumber()).toBe(15))
			expect(getWeekNumbers()).toEqual([15, 16, 17, 18, 19, 20, 21])
		})

		it.each([
			{ name: "wednesday", today: "2026-03-11" },
			{ name: "friday", today: "2026-03-13" },
			{ name: "saturday", today: "2026-03-14" },
		])("should open with the current day centered on $name", async ({ today }) => {
			const date = new Date(`${today}T15:00:00`)
			jest.setSystemTime(date)
			await renderHome("no-workout")

			layoutWeek()

			expectCenteredDay(date.getDay())
		})

		it("should open at the start of the list on sunday", async () => {
			jest.setSystemTime(new Date("2026-03-08T15:00:00"))
			await renderHome("no-workout")

			layoutWeek()

			expect(getWeekOffset()).toBe(0)
		})

		it("should center the new day when the day changes with the screen open", async () => {
			jest.setSystemTime(new Date("2026-03-13T23:58:00"))
			await renderHome("no-workout")
			layoutWeek()
			expectCenteredDay(5)

			jest.setSystemTime(new Date("2026-03-14T00:04:00"))
			await focusScreen()

			await waitFor(() => expect(getCurrentDayNumber()).toBe(14))
			expectCenteredDay(6)
		})
	})

	describe("blog", () => {
		it("should show the title and the summary of the articles, in order", async () => {
			await renderHome("no-workout")

			expect(getTexts(IDS.BLOG_CARD_TITLE)).toEqual(
				blogArticles.map(({ title }) => title),
			)
			expect(getTexts(IDS.BLOG_CARD_SUMMARY)).toEqual(
				blogArticles.map(({ summary }) => summary),
			)
		})

		it.each(blogArticles)("should open $id", async ({ id, title }) => {
			await renderHome("no-workout")
			const card = screen.getByTestId(IDS.BLOG_CARD({ id }))
			expect(within(card).getByTestId(IDS.BLOG_CARD_TITLE)).toHaveTextContent(title)

			fireEvent.press(card)

			expect(mockPush).toHaveBeenCalledTimes(1)
			expect(mockPush).toHaveBeenCalledWith({
				pathname: "/(application)/article/[articleId]",
				params: { articleId: id },
			})
		})
	})

	describe("loading", () => {
		it("should show the skeleton in place of the card on the first load", async () => {
			const release = holdLoad()
			render(<HomeScreen />)
			await waitFor(() => expectLoads(1))

			expect(screen.getByTestId(IDS.TODAY_CARD_LOADING)).toBeTruthy()
			expect(screen.queryAllByTestId(IDS.WEEK_DAY_NUMBER).length).toBe(0)

			await release()

			await screen.findByTestId(getCardId("no-workout"))
			expect(screen.queryByTestId(IDS.TODAY_CARD_LOADING)).toBeNull()
		})

		it("should keep the card while it updates", async () => {
			await renderHome("no-workout")
			await seedWorkouts(wednesdayWorkout)
			const release = holdLoad()

			advanceMinutes(6)
			await focusScreen()

			expectLoads(1)
			expect(screen.getByTestId(getCardId("no-workout"))).toBeTruthy()
			expect(screen.queryByTestId(IDS.TODAY_CARD_LOADING)).toBeNull()

			await release()

			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
		})
	})

	describe("error", () => {
		it("should warn and show no workout when the first load fails", async () => {
			await seedWorkouts(wednesdayWorkout)
			mockLoadFailure()

			await renderHome("no-workout")

			await expectLoadErrorToast()
			expect(getWeekNumbers()).toEqual([8, 9, 10, 11, 12, 13, 14])
			expect(getCurrentDayNumber()).toBe(11)
		})

		it("should try again the next time the screen is opened", async () => {
			await seedWorkouts(wednesdayWorkout)
			mockLoadFailure()
			await renderHome("no-workout")

			leaveScreen()
			await focusScreen()

			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
		})

		it("should warn and keep the data when an update fails, then try again", async () => {
			await seedWorkouts(wednesdayWorkout)
			await renderHome("not-started")
			await seedSessions({})
			mockLoadFailure()

			advanceMinutes(6)
			await focusScreen()

			await expectLoadErrorToast()
			expect(screen.getByTestId(getCardId("not-started"))).toBeTruthy()

			await focusScreen()

			expect(await screen.findByTestId(getCardId("finished"))).toBeTruthy()
		})

		it("should not warn over another screen, then try again when opened", async () => {
			render(
				<>
					<HomeScreen />
					<WorkoutList />
				</>,
			)
			await screen.findByTestId(getCardId("no-workout"))
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
			mockLoadFailure()

			leaveScreen()
			await createWednesdayWorkout()
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
			await waitForLoadFailure()

			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeNull()

			await focusScreen()

			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeNull()
		})
	})

	describe("update", () => {
		it("should load again when the screen is opened only after 5 minutes", async () => {
			await renderHome("no-workout")
			await seedWorkouts(wednesdayWorkout)
			spyOnLoad()

			leaveScreen()
			advanceMinutes(4)
			await focusScreen()
			expectLoads(0)

			leaveScreen()
			advanceMinutes(2)
			await focusScreen()
			expectLoads(1)
			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
		})

		it("should load again when the app comes back only after 5 minutes", async () => {
			await renderHome("no-workout")
			await seedWorkouts(wednesdayWorkout)
			spyOnLoad()

			await sendAppToBackgroundFor(4)
			expectLoads(0)

			await sendAppToBackgroundFor(2)
			expectLoads(1)
			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
		})

		it("should not load when the app comes back with another screen open", async () => {
			await renderHome("no-workout")
			spyOnLoad()

			leaveScreen()
			await sendAppToBackgroundFor(6)

			expectLoads(0)
		})

		// Como no app, a Home continua montada enquanto a pessoa usa a outra tela
		it("should offer to start a workout just created for today", async () => {
			render(
				<>
					<HomeScreen />
					<WorkoutList />
				</>,
			)
			await screen.findByTestId(getCardId("no-workout"))
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)

			await createWednesdayWorkout()

			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
		})

		it("should stop offering a workout that was deleted", async () => {
			await seedWorkouts(wednesdayWorkout)
			render(
				<>
					<HomeScreen />
					<WorkoutList />
				</>,
			)
			await screen.findByTestId(getCardId("not-started"))

			const { DELETE_BUTTON } = WORKOUT_LIST_SCREEN_TEST_IDS
			fireEvent.press(
				await screen.findByTestId(DELETE_BUTTON({ id: wednesdayWorkout.id })),
			)
			fireEvent.press(await screen.findByTestId(DELETE_BUTTON({ id: "confirm" })))

			expect(await screen.findByTestId(getCardId("no-workout"))).toBeTruthy()
		})

		it("should offer to start a workout just edited to include today", async () => {
			await seedWorkouts(thursdayWorkout)
			jest.mocked(useLocalSearchParams).mockReturnValue({
				workoutId: thursdayWorkout.id,
			})
			render(
				<>
					<HomeScreen />
					<WorkoutDetail />
				</>,
			)
			await screen.findByTestId(getCardId("no-workout"))

			await addWednesdayToWorkout()

			expect(await screen.findByTestId(getCardId("not-started"))).toBeTruthy()
			expectStartsWorkout(thursdayWorkout.id)
		})

		it("should show the session just finished", async () => {
			const { workout, singleSetExercise, exercisesWithSets } = workoutSessionMocks
			await seedWorkouts(workout)
			await asTestableRepository(WorkoutExerciseRepo).seed([
				singleSetExercise,
				exercisesWithSets[0],
			])
			jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId: workout.id })
			render(
				<>
					<HomeScreen />
					<WorkoutSession />
				</>,
			)
			await screen.findByTestId(getCardId("not-started"))

			await finishFirstSetAndLeave(singleSetExercise.sets[0].id)

			expect(await screen.findByTestId(getCardId("finished"))).toBeTruthy()
			expectOption("exercises", "1/2 exercícios")
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

function getCardId(status: TodayWorkoutModel["status"]) {
	return IDS.TODAY_CARD({ status })
}

function getOptionId(id: string) {
	return IDS.TODAY_CARD_OPTION({ id })
}

async function renderHome(status: TodayWorkoutModel["status"]) {
	render(<HomeScreen />)
	await screen.findByTestId(getCardId(status))
}

// Fora do leitor de tela, porque a saudação já diz o nome
function getAvatar() {
	return screen.getByTestId(IDS.AVATAR, { includeHiddenElements: true })
}

async function seedWorkouts(...workouts: Omit<WorkoutModel, "userId">[]) {
	await asTestableRepository(WorkoutRepo).seed(
		workouts.map((workout) => ({ ...workout, userId: user.id })),
	)
}

async function seedSessions(...sessions: Partial<WorkoutSessionModel>[]) {
	await asTestableRepository(WorkoutSessionRepo).seed(
		sessions.map((session) => ({ ...todaySession, userId: user.id, ...session })),
	)
}

function pressOption(id: string) {
	fireEvent.press(screen.getByTestId(getOptionId(id)))
}

function expectOption(id: string, label: string) {
	expect(
		screen.getByTestId(IDS.TODAY_CARD_OPTION_LABEL({ id })).props.children,
	).toBe(label)
}

function expectStartsWorkout(workoutId: string) {
	mockPush.mockClear()
	pressOption("start-workout")
	expect(mockPush).toHaveBeenCalledTimes(1)
	expect(mockPush).toHaveBeenCalledWith({
		pathname: "/(application)/workout/[workoutId]",
		params: { workoutId },
	})
}

function getTexts(testId: string) {
	return screen.getAllByTestId(testId).map((text) => text.props.children)
}

function getWeekNumbers() {
	return getTexts(IDS.WEEK_DAY_NUMBER)
}

// Nada é medido no Jest: as medidas vêm daqui, com os 7 dias mais largos que a lista
const WEEK_WIDTH = 300
const DAY_WIDTH = 50
const DAY_GAP = 4

function layoutWeek() {
	const week = screen.getByTestId(IDS.WEEK_DAYS)
	fireEvent(week, "layout", getLayoutEvent(0, WEEK_WIDTH))
	// O evento sobe do número até o dia, que é quem mede
	screen.getAllByTestId(IDS.WEEK_DAY_NUMBER).forEach((day, index) => {
		fireEvent(day, "layout", getLayoutEvent(index * (DAY_WIDTH + DAY_GAP), DAY_WIDTH))
	})
}

function getLayoutEvent(x: number, width: number) {
	return { nativeEvent: { layout: { x, y: 0, width, height: 75 } } }
}

function getWeekOffset() {
	const lastScroll = jest.mocked(ScrollView.prototype.scrollTo).mock.lastCall?.[0]
	return typeof lastScroll === "object" ? lastScroll.x : lastScroll
}

function expectCenteredDay(weekDay: number) {
	const dayCenter = weekDay * (DAY_WIDTH + DAY_GAP) + DAY_WIDTH / 2
	const offset = dayCenter - WEEK_WIDTH / 2
	const { contentContainerStyle } = screen.getByTestId(IDS.WEEK_DAYS).props

	expect(getWeekOffset()).toBe(offset)
	// Sem espaço depois do dia, a lista pararia antes do centro
	expect(StyleSheet.flatten(contentContainerStyle).minWidth).toBe(offset + WEEK_WIDTH)
}

function getCurrentDayNumber() {
	const currentDay = within(screen.getByTestId(IDS.CURRENT_WEEK_DAY))
	return currentDay.getByTestId(IDS.WEEK_DAY_NUMBER).props.children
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

// A busca da sessão é a primeira do carregamento: conta uma vez por carga
function spyOnLoad() {
	return jest.spyOn(WorkoutSessionRepo, "getLastSessionEndedBetween").mockClear()
}

function expectLoads(count: number) {
	expect(WorkoutSessionRepo.getLastSessionEndedBetween).toHaveBeenCalledTimes(count)
}

// Segura a próxima carga até a função devolvida ser chamada
function holdLoad() {
	const load = WorkoutSessionRepo.getLastSessionEndedBetween
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	spyOnLoad().mockImplementationOnce(async (params) => {
		await released
		return load(params)
	})
	return () => act(async () => release())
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

// Sem aviso na tela, só o cache diz que a carga já falhou
async function waitForLoadFailure() {
	await waitFor(() =>
		expect(
			queryClient.getQueryCache().findAll({
				queryKey: [workoutQueryKeys.today],
				predicate: ({ state }) => state.status === "error",
			}).length,
		).toBe(1),
	)
}

async function expectLoadErrorToast() {
	await screen.findByTestId(TOAST_ROOT_TEST_ID)
	expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
		LOAD_ERROR_MESSAGE,
	)
}

async function createWednesdayWorkout() {
	const emptyState = within(screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE))
	fireEvent.press(emptyState.getByText("Criar treino"))

	fireEvent.changeText(await screen.findByPlaceholderText("Treino X"), "Treino de quarta")
	fireEvent.changeText(screen.getByPlaceholderText("Treino de costas"), "Força")
	fireEvent.press(screen.getByText("Mobilidade"))
	fireEvent.press(screen.getAllByText("Q")[0])

	// A validação do formulário é assíncrona
	await waitFor(() => expect(screen.getByText("Criar")).toBeEnabled())
	fireEvent.press(screen.getByText("Criar"))
}

// Sem exercícios no treino, o único lápis é o do banner
async function addWednesdayToWorkout() {
	await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)
	fireEvent.press(screen.UNSAFE_getByType(IconEdit))
	await screen.findByPlaceholderText("Treino X")
	fireEvent.press(screen.getAllByText("Q")[0])

	await waitFor(() => expect(screen.getByText("Confirmar")).toBeEnabled())
	fireEvent.press(screen.getByText("Confirmar"))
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
