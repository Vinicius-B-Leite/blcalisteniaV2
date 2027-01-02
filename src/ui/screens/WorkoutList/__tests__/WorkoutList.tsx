import { act, asTestableRepository, fireEvent, render, screen, waitFor } from "@/tests"
import { Dispatch, SetStateAction, useState } from "react"
import { WorkoutList } from "../WorkoutList"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "../constants"
import { AuthRepo } from "@/repos/Auth"
import { ExerciseRepo } from "@/repos/Exercise"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { SearchExercises } from "@/screens/SearchExercises"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "@/screens/SearchExercises/constants"
import { workoutListMocks } from "../__mocks__/workoutListMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"
import { AuthModel } from "@/domains/Auth"
import { WorkoutModel } from "@/domains/Workout"
import {
	DeviceEventEmitter,
	Keyboard,
	KeyboardAvoidingView,
	StyleSheet,
	TextInput,
} from "react-native"

let user: AuthModel

const mockPush = jest.fn()
const mockSetParams = jest.fn()

jest.mocked(useRouter).mockReturnValue({
	push: mockPush,
	setParams: mockSetParams,
} as unknown as Router)

describe("Workout List Screen (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await asTestableRepository(ExerciseRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useLocalSearchParams).mockReturnValue({})
		user = await AuthRepo.signInAnonymous({ name: "Test User" })
	})

	it("should render correctly", () => {
		render(<WorkoutList />)
	})

	describe("Workout display", () => {
		it("should show loading state when fetching workouts", () => {
			render(<WorkoutList />)

			expect(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeTruthy()
		})

		it("should show workout items after loading", async () => {
			createWorkout(workoutListMocks.createWorkout[0])

			render(<WorkoutList />)

			expect(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeTruthy()

			const workoutItems = await screen.findAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)

			expect(workoutItems.length).toBeGreaterThan(0)
		})

		it("should show only the workouts of the user", async () => {
			await asTestableRepository(WorkoutRepo).seed([
				...generateWorkouts(1),
				{ ...workoutListMocks.createWorkout[0], userId: "other-user" },
			])

			render(<WorkoutList />)

			await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: "100" }),
			)
			expect(
				screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM).length,
			).toBe(1)
		})

		it("should show empty state when no workouts are available", async () => {
			await asTestableRepository(WorkoutRepo).clear()
			render(<WorkoutList />)

			expect(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeTruthy()

			await waitFor(
				() => {
					// Pela contagem: enquanto o elemento existe, toBeFalsy imprime a árvore
					// inteira do React a cada tentativa, o que leva segundos
					expect(
						screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_STATE).length,
					).toBe(0)
				},
				{ timeout: 2000 },
			)

			const workoutItems = screen.queryAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)

			expect(workoutItems.length).toBe(0)

			expect(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE),
			).toBeTruthy()
		})

		it("should refresh the workout list when pull to refresh is triggered", async () => {
			createWorkout(workoutListMocks.createWorkout[0])
			createWorkout(workoutListMocks.createWorkout[1])

			render(<WorkoutList />)

			const workoutItems = await screen.findAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)
			expect(workoutItems.length).toBe(2)

			await act(async () => {
				createWorkout(workoutListMocks.createWorkout[2])
			})

			const flatList = screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)

			await act(async () => {
				flatList.props.refreshControl.props.onRefresh()
			})

			await waitFor(() => {
				const updatedWorkoutItems = screen.getAllByTestId(
					WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
				)
				expect(updatedWorkoutItems.length).toBe(3)
			})
		})
	})

	// Remontar a lista perderia a rolagem e desenharia todos os cards de novo
	it("should keep the same list mounted when the delete modal opens", async () => {
		const [workout] = workoutListMocks.createWorkout
		await WorkoutRepo.createWorkout({ ...workout, userId: user.id })
		render(<WorkoutList />)
		const list = await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)

		fireEvent.press(
			screen.getByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: workout.id }),
			),
		)
		await screen.findByTestId(
			WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: "confirm" }),
		)

		// Comparados antes do expect, que imprimiria a árvore inteira na falha
		const isSameList =
			screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST) === list
		expect(isSameList).toBe(true)
	})

	describe("Exercise count", () => {
		const [pushUp, pullUp] = workoutListMocks.exercises
		const { customExercise } = workoutListMocks

		beforeEach(async () => {
			await asTestableRepository(ExerciseRepo).seed([
				pushUp,
				pullUp,
				{ ...customExercise, userId: user.id },
			])
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(3))
		})

		it("should show how many exercises each workout has", async () => {
			await addExercises("100", [pushUp.id, pullUp.id])
			await addExercises("101", [pushUp.id])

			render(<WorkoutList />)

			await waitForExerciseCounts({
				100: "2 exercícios",
				101: "1 exercício",
				102: "Nenhum exercício",
			})
		})

		it("should not count an exercise deleted before the list was opened", async () => {
			await addExercises("100", [pushUp.id, "deleted-exercise"])

			render(<WorkoutList />)

			await waitForExerciseCounts({ 100: "1 exercício" })
		})

		it("should stop counting an exercise just deleted", async () => {
			await addExercises("100", [pushUp.id, pullUp.id, customExercise.id])
			await addExercises("101", [customExercise.id])
			render(
				<>
					<WorkoutList />
					<SearchExercises />
				</>,
			)
			await waitForExerciseCounts({ 100: "3 exercícios", 101: "1 exercício" })

			const { DELETE_EXERCISE_BUTTON, DELETE_EXERCISE_MODAL_CONFIRM } =
				SEARCH_EXERCISES_SCREEN_TEST_IDS
			fireEvent.press(
				await screen.findByTestId(DELETE_EXERCISE_BUTTON(customExercise)),
			)
			// "Remover" só habilita depois da busca dos treinos do exercício
			await waitFor(() => {
				expect(
					screen.getByTestId(DELETE_EXERCISE_MODAL_CONFIRM).props
						.accessibilityState?.disabled,
				).toBeFalsy()
			})
			fireEvent.press(screen.getByTestId(DELETE_EXERCISE_MODAL_CONFIRM))

			await waitForExerciseCounts({ 100: "2 exercícios", 101: "Nenhum exercício" })
		})
	})

	describe("Search functionality", () => {
		it("should filter workouts searching by title and show all workouts when search is cleared", async () => {
			createWorkout(workoutListMocks.createWorkout[0])
			createWorkout(workoutListMocks.createWorkout[1])

			render(<WorkoutList />)

			const workoutItems = await screen.findAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)
			expect(workoutItems.length).toBe(2)

			const searchInput = screen.getByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.SEARCH_INPUT,
			)
			fireEvent.changeText(
				searchInput,
				workoutListMocks.createWorkout[0].title.substring(0, 11),
			)

			const filteredWorkoutItems = await screen.findAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)

			expect(filteredWorkoutItems.length).toBe(1)
			expect(screen.getByText(workoutListMocks.createWorkout[0].title)).toBeTruthy()

			fireEvent.changeText(searchInput, "")

			const allWorkoutItems = await screen.findAllByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM,
			)

			expect(allWorkoutItems.length).toBe(2)
		})

		it("should not find a workout of another user", async () => {
			const [workout] = workoutListMocks.createWorkout
			await asTestableRepository(WorkoutRepo).seed([
				...generateWorkouts(1),
				{ ...workout, userId: "other-user" },
			])
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.SEARCH_INPUT),
				workout.title,
			)

			expect(
				await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.NO_SEARCH_RESULTS),
			).toBeTruthy()
		})

		it("should show message feedback when no workouts match the search query", async () => {
			createWorkout(workoutListMocks.createWorkout[0])

			render(<WorkoutList />)

			const searchInput = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.SEARCH_INPUT,
			)

			fireEvent.changeText(searchInput, "Nonexistent Workout")

			expect(
				await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.NO_SEARCH_RESULTS),
			).toBeTruthy()
		})
	})

	describe("Workout creation", () => {
		it("should create the workout of the user, with the days in the order of the week", async () => {
			render(<WorkoutList />)
			await openCreateModal()

			fillCreateForm("Treino novo")
			fireEvent.press(screen.getAllByText("S")[2])
			fireEvent.press(screen.getAllByText("T")[0])
			fireEvent.press(screen.getByText("D"))
			await confirmCreate()

			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
			const { items } = await WorkoutRepo.getAllWorkouts({
				userId: user.id,
				page: 0,
				limit: 20,
			})
			expect(items).toMatchObject([
				{
					userId: user.id,
					title: "Treino novo",
					description: "Treino criado no teste",
					category: "mobility",
					weekDaysFrequency: [0, 2, 6],
				},
			])
		})

		it("should open the modal empty after creating a workout", async () => {
			render(<WorkoutList />)
			await openCreateModal()
			fillCreateForm("Treino novo")
			fireEvent.press(screen.getByText("D"))
			await confirmCreate()
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)

			fireEvent.press(screen.getByText("Adicionar treino"))

			const nameInput = await screen.findByPlaceholderText("Treino X")
			expect(nameInput.props.value).toBe("")
			expect(screen.getByPlaceholderText("Treino de costas").props.value).toBe("")
			await waitFor(() => expect(screen.getByText("Criar")).toBeDisabled())
		})
	})

	describe("Workout deletion", () => {
		it("should delete a workout and update the list", async () => {
			createWorkout(workoutListMocks.createWorkout[0])

			render(<WorkoutList />)

			const workoutItem = await screen.findByText(
				workoutListMocks.createWorkout[0].title,
			)
			expect(workoutItem).toBeTruthy()

			const openModalDelete = screen.getByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({
					id: workoutListMocks.createWorkout[0].id,
				}),
			)

			fireEvent.press(openModalDelete)

			const confirmDeleteButton = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({
					id: "confirm",
				}),
			)

			await act(async () => {
				await fireEvent.press(confirmDeleteButton)
			})

			await waitFor(async () => {
				expect(
					screen.queryByText(workoutListMocks.createWorkout[0].title),
				).toBeFalsy()

				expect(
					await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE),
				).toBeTruthy()
			})
		})
	})

	describe("Navigation", () => {
		it("should navigate to workout details when redirect button is pressed with correct workout ID", async () => {
			createWorkout(workoutListMocks.createWorkout[0])
			createWorkout(workoutListMocks.createWorkout[1])

			render(<WorkoutList />)

			const toDetailsButtons = await screen.findAllByTestId(
				new RegExp(WORKOUT_LIST_SCREEN_TEST_IDS.TO_DETAILS_BUTTON({ id: ".*" })),
			)

			fireEvent.press(toDetailsButtons[1])

			expect(mockPush).toHaveBeenCalledWith({
				pathname: "/(application)/workout/[workoutId]",
				params: { workoutId: workoutListMocks.createWorkout[1].id },
			})
		})
	})

	describe("Create modal opened from Home", () => {
		it("should open the modal without waiting for the list, and clear the param", () => {
			jest.mocked(useLocalSearchParams).mockReturnValue({ openCreateModal: "true" })

			render(<WorkoutList />)

			expect(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeTruthy()
			expectCreateModalVisible(true)
			expect(mockSetParams).toHaveBeenCalledTimes(1)
			expect(mockSetParams).toHaveBeenCalledWith({ openCreateModal: undefined })
		})

		it("should keep the modal closed without the param", async () => {
			render(<WorkoutList />)

			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)

			expectCreateModalVisible(false)
			expect(mockSetParams).not.toHaveBeenCalled()
		})

		it("should not reopen after being closed, but open again when asked again", async () => {
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(1))
			mockRouteParams({ openCreateModal: "true" })
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
			expectCreateModalVisible(true)

			fireEvent.press(screen.getByText("Cancelar"))
			expectCreateModalVisible(false)

			// Pela tab bar, a tela continua montada e a rota vem sem parâmetros
			navigateToScreen({})
			expectCreateModalVisible(false)

			navigateToScreen({ openCreateModal: "true" })
			expectCreateModalVisible(true)
		})
	})

	// Cada toque soma ao anterior: um botão que a lista não redesenhou usaria a seleção antiga
	it("should create the workout with every week day chosen in the modal", async () => {
		jest.mocked(useLocalSearchParams).mockReturnValue({ openCreateModal: "true" })
		render(<WorkoutList />)

		fireEvent.changeText(screen.getByPlaceholderText("Treino X"), "Treino A")
		fireEvent.changeText(screen.getByPlaceholderText("Treino de costas"), "Costas")
		fireEvent.press(screen.getByText("Força"))
		fireEvent.press(screen.getByText("D"))
		fireEvent.press(screen.getByText("T"))
		// O botão só habilita depois da validação, que é assíncrona
		await waitFor(() => expect(screen.getByText("Criar")).toBeEnabled())
		fireEvent.press(screen.getByText("Criar"))

		await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
		const { items } = await WorkoutRepo.getAllWorkouts({
			userId: user.id,
			page: 0,
			limit: 20,
		})
		expect(items.map((item) => item.weekDaysFrequency)).toEqual([[0, 2]])
	})

	describe("Keyboard", () => {
		afterEach(async () => {
			await closeKeyboard()
			jest.spyOn(TextInput.State, "currentlyFocusedInput").mockRestore()
			jest.spyOn(Keyboard, "dismiss").mockRestore()
		})

		it("should lift the modal, and not the screen behind it, while typing in the form", async () => {
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(1))
			mockRouteParams({ openCreateModal: "true" })
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
			const [screenArea, modalArea] = getKeyboardAreas()

			focusFieldOf(modalArea)
			await openKeyboard()

			// Os 10 da área segura o teclado pode cobrir
			expect(getPaddingBottom(modalArea)).toBe(KEYBOARD_HEIGHT - 10)
			expect(getPaddingBottom(screenArea)).toBe(0)

			await closeKeyboard()
			expect(getPaddingBottom(modalArea)).toBe(0)
		})

		it("should shrink the screen while typing in the search", async () => {
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
			const [screenArea] = getKeyboardAreas()

			focusFieldOf(screenArea)
			await openKeyboard()

			// O teclado pode cobrir o fim da tela: 10 da área segura e 20 de margem
			expect(getPaddingBottom(screenArea)).toBe(KEYBOARD_HEIGHT - 30)
		})

		it("should not shrink for a field of another screen", async () => {
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
			const [screenArea] = getKeyboardAreas()

			mockFocusedField()
			await openKeyboard()

			expect(getPaddingBottom(screenArea)).toBe(0)
		})

		it("should close the keyboard of the search when a modal opens", async () => {
			const dismissSpy = jest.spyOn(Keyboard, "dismiss")
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(1))
			render(<WorkoutList />)
			await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
			expect(dismissSpy).not.toHaveBeenCalled()

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: "100" }),
				),
			)

			expect(dismissSpy).toHaveBeenCalledTimes(1)
		})
	})

	describe("Error handling", () => {
		it("should show error toast when deleting a workout fails", async () => {
			await asTestableRepository(WorkoutRepo).seed([
				{ ...workoutListMocks.createWorkout[0], userId: user.id },
			])

			render(<WorkoutList />)

			const deleteButton = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({
					id: workoutListMocks.createWorkout[0].id,
				}),
			)
			fireEvent.press(deleteButton)

			const confirmButton = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: "confirm" }),
			)

			await asTestableRepository(WorkoutRepo).clear()

			await act(async () => {
				fireEvent.press(confirmButton)
			})

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				"Treino não encontrado",
			)
		})
	})

	describe("Pagination", () => {
		it("should not show loading spinner when list has fewer items than page size", async () => {
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(5))

			render(<WorkoutList />)

			await screen.findAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)

			expect(
				screen.queryByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.LOADING_NEXT_PAGE),
			).toBeNull()
		})

		it("should load next page when end of list is reached (infinite scroll)", async () => {
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(21))

			render(<WorkoutList />)

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})

			const flatList = screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)
			await act(async () => {
				flatList.props.onEndReached()
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(21)
			})
		})

		it("should reset to page 0 when search text changes", async () => {
			await asTestableRepository(WorkoutRepo).seed([
				...generateWorkouts(3, "Força", 100),
				...generateWorkouts(18, "Aeróbico", 200),
			])

			render(<WorkoutList />)

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})

			const searchInput = screen.getByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.SEARCH_INPUT,
			)
			fireEvent.changeText(searchInput, "Força")

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(3)
			})
		})

		it("should support pagination combined with search text", async () => {
			await asTestableRepository(WorkoutRepo).seed(generateWorkouts(25, "Força"))

			render(<WorkoutList />)

			const searchInput = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.SEARCH_INPUT,
			)
			fireEvent.changeText(searchInput, "Força")

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})

			const flatList = screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)
			await act(async () => {
				flatList.props.onEndReached()
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(25)
			})
		})

		it("should show empty state after pull-to-refresh when all items removed", async () => {
			const workouts = generateWorkouts(21)
			await asTestableRepository(WorkoutRepo).seed(workouts)

			render(<WorkoutList />)

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})

			await act(async () => {
				screen
					.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)
					.props.onEndReached()
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(21)
			})

			await asTestableRepository(WorkoutRepo).clear()

			await act(async () => {
				screen
					.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)
					.props.refreshControl.props.onRefresh()
			})

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE),
				).toBeTruthy()
			})
		})

		it("should reset pagination after deleting a workout", async () => {
			const workouts = generateWorkouts(21)
			await asTestableRepository(WorkoutRepo).seed(workouts)

			render(<WorkoutList />)

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})

			const flatList = screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_LIST)
			await act(async () => {
				flatList.props.onEndReached()
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(21)
			})

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: workouts[0].id }),
				),
			)

			const confirmButton = await screen.findByTestId(
				WORKOUT_LIST_SCREEN_TEST_IDS.DELETE_BUTTON({ id: "confirm" }),
			)
			await act(async () => {
				fireEvent.press(confirmButton)
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM)
						.length,
				).toBe(20)
			})
		})
	})
})

type RouteParams = { openCreateModal?: string }

let setRouteParams: Dispatch<SetStateAction<RouteParams>> = () => {}

// Como no app, os parâmetros duram até alguém trocar, e a troca renderiza a tela de novo
function mockRouteParams(initialParams: RouteParams) {
	jest.mocked(useLocalSearchParams).mockImplementation(() => {
		const [params, setParams] = useState(initialParams)
		setRouteParams = setParams
		return params
	})
	mockSetParams.mockImplementation((newParams: RouteParams) =>
		setRouteParams((params) => ({ ...params, ...newParams })),
	)
}

function navigateToScreen(params: RouteParams) {
	act(() => setRouteParams(params))
}

function expectCreateModalVisible(isVisible: boolean) {
	expect(screen.queryAllByPlaceholderText("Treino X").length).toBe(isVisible ? 1 : 0)
}

async function addExercises(workoutId: string, exerciseIds: string[]) {
	for (const exerciseId of exerciseIds) {
		await WorkoutExerciseRepo.addExercise({ workoutId, exerciseId }, [])
	}
}

async function waitForExerciseCounts(labels: Record<string, string>) {
	await waitFor(() => {
		const counts = Object.keys(labels).map((id) => [
			id,
			screen.queryByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EXERCISE_COUNT({ id }))
				?.props.children,
		])
		expect(Object.fromEntries(counts)).toEqual(labels)
	})
}

async function openCreateModal() {
	await screen.findByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE)
	fireEvent.press(screen.getByText("Criar treino"))
	await screen.findByPlaceholderText("Treino X")
}

function fillCreateForm(name: string) {
	fireEvent.changeText(screen.getByPlaceholderText("Treino X"), name)
	fireEvent.changeText(
		screen.getByPlaceholderText("Treino de costas"),
		"Treino criado no teste",
	)
	fireEvent.press(screen.getByText("Mobilidade"))
}

async function confirmCreate() {
	// A validação do formulário é assíncrona
	await waitFor(() => expect(screen.getByText("Criar")).toBeEnabled())
	fireEvent.press(screen.getByText("Criar"))
	await waitFor(() => expectCreateModalVisible(false))
}

function createWorkout(workout: Omit<WorkoutModel, "id" | "userId">) {
	return WorkoutRepo.createWorkout({ ...workout, userId: user.id })
}

function generateWorkouts(
	count: number,
	titlePrefix = "Treino",
	startId = 100,
): WorkoutModel[] {
	return Array.from({ length: count }, (_, i) => ({
		id: String(startId + i),
		userId: user.id,
		title: `${titlePrefix} ${String(i + 1).padStart(3, "0")}`,
		category: "strength" as const,
		imageUrl: "strength.jpg",
		description: "Description",
		weekDaysFrequency: [1] as WorkoutModel["weekDaysFrequency"],
	}))
}

const SCREEN_HEIGHT = 844
const KEYBOARD_HEIGHT = 336

const isHostElement = ({ type }: { type: unknown }) => typeof type === "string"

// As áreas que se ajustam ao teclado: a da tela e, com um modal aberto, a dele. No Jest
// nada tem tamanho, então cada uma recebe o da tela inteira
function getKeyboardAreas() {
	const areas = screen
		.UNSAFE_getAllByType(KeyboardAvoidingView)
		.map((area) => area.findAll(isHostElement)[0])
	areas.forEach((area) =>
		fireEvent(area, "layout", {
			persist: () => {},
			nativeEvent: { layout: { x: 0, y: 0, width: 390, height: SCREEN_HEIGHT } },
		}),
	)
	return areas
}

function mockFocusedField() {
	const field = {} as ReturnType<typeof TextInput.State.currentlyFocusedInput>
	jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue(field)
}

// No aparelho, o foco sobe do campo até a área. No Jest ele para no primeiro componente
// que o escuta, então é disparado direto na área
function focusFieldOf(area: ReturnType<typeof getKeyboardAreas>[number]) {
	mockFocusedField()
	fireEvent(area, "focus", { stopPropagation: () => {} })
}

async function openKeyboard() {
	const event = {
		endCoordinates: {
			screenX: 0,
			screenY: SCREEN_HEIGHT - KEYBOARD_HEIGHT,
			width: 390,
			height: KEYBOARD_HEIGHT,
		},
	}
	await act(async () => {
		DeviceEventEmitter.emit("keyboardWillShow", event)
		DeviceEventEmitter.emit("keyboardDidShow", event)
	})
}

async function closeKeyboard() {
	await act(async () => {
		DeviceEventEmitter.emit("keyboardWillHide")
		DeviceEventEmitter.emit("keyboardDidHide")
	})
}

function getPaddingBottom(area: ReturnType<typeof getKeyboardAreas>[number]) {
	return StyleSheet.flatten(area.props.style).paddingBottom ?? 0
}
