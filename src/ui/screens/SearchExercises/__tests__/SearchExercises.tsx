import { act, asTestableRepository, fireEvent, render, screen, waitFor } from "@/tests"
import { SearchExercises } from "../SearchExercises"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "../constants"
import { CREATE_EXERCISE_MODAL_TEST_IDS } from "../components/CreateExerciseModal/constants"
import { WorkoutDetail } from "@/screens/WorkoutDetail"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "@/screens/WorkoutDetail/constants"
import { defaultExercises as catalog } from "@/constants"
import { useDatabaseSeed } from "@/infra/database/useDatabaseSeed"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseModel } from "@/domains/WorkoutExercise"
import { ExerciseRepo } from "@/repos/Exercise"
import { AuthRepo } from "@/repos/Auth"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { searchExercisesMocks } from "../__mocks__/searchExercisesMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { useLocalSearchParams, useRouter } from "expo-router"
import { PropsWithChildren } from "react"
import { Dimensions, Image } from "react-native"
import { FlashList } from "@shopify/flash-list"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"

const mockBack = jest.fn()

jest.mocked(useRouter).mockReturnValue({
	back: mockBack,
} as unknown as ReturnType<typeof useRouter>)

const {
	workout,
	otherWorkout,
	squatInWorkout,
	squatInWorkoutCopy,
	squatInOtherWorkout,
	pullUpInWorkout,
	pushUpInWorkout,
	squatNamesake,
} = searchExercisesMocks
const [squat, pullUp] = searchExercisesMocks.defaultExercises

jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId: workout.id })

describe("Search Exercises Screen (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(ExerciseRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await asTestableRepository(WorkoutRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
	})

	it("should show loading state on start", () => {
		render(<SearchExercises />)
		expect(
			screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_STATE),
		).toBeTruthy()
	})

	it("should disable the Add button when no exercise is selected", async () => {
		await asTestableRepository(ExerciseRepo).seed(
			searchExercisesMocks.defaultExercises,
		)

		render(<SearchExercises />)

		await screen.findAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)

		const addButton = screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON)
		expect(addButton.props.accessibilityState?.disabled).toBeTruthy()
	})

	it("should select and deselect an exercise", async () => {
		await asTestableRepository(ExerciseRepo).seed(
			searchExercisesMocks.defaultExercises,
		)

		render(<SearchExercises />)

		await screen.findAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)

		const toggleBtn = screen.getByTestId(
			SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({
				id: searchExercisesMocks.defaultExercises[0].id,
			}),
		)

		fireEvent.press(toggleBtn)

		await waitFor(() => {
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
					.accessibilityState?.disabled,
			).toBeFalsy()
		})

		fireEvent.press(toggleBtn)

		await waitFor(() => {
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
					.accessibilityState?.disabled,
			).toBeTruthy()
		})
	})

	it("should call back navigation when Add button is pressed with a selected exercise", async () => {
		await asTestableRepository(ExerciseRepo).seed(
			searchExercisesMocks.defaultExercises,
		)

		render(<SearchExercises />)

		await screen.findAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)

		fireEvent.press(
			screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({
					id: searchExercisesMocks.defaultExercises[0].id,
				}),
			),
		)

		await waitFor(() => {
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
					.accessibilityState?.disabled,
			).toBeFalsy()
		})

		fireEvent.press(screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON))

		expect(mockBack).toHaveBeenCalled()
	})

	it("should keep Add button enabled even after a filter hides the selected exercise", async () => {
		await asTestableRepository(ExerciseRepo).seed(
			searchExercisesMocks.defaultExercises,
		)

		render(<SearchExercises />)

		await waitForItemCount(5)

		// Select "Agachamento" (legs, id "1")
		fireEvent.press(
			screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({
					id: searchExercisesMocks.defaultExercises[0].id,
				}),
			),
		)

		await waitFor(() => {
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
					.accessibilityState?.disabled,
			).toBeFalsy()
		})

		// "Flex" matches only "Flexão" — hides "Agachamento"
		fireEvent.changeText(
			screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
			"Flex",
		)

		await waitForItemCount(1)

		// ADD button should remain enabled — selection is preserved even when item is filtered out
		expect(
			screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
				.accessibilityState?.disabled,
		).toBeFalsy()
	})

	describe("Unified List", () => {
		it("should display 5 default and 3 custom exercises as a single unified list of 8 items", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)
		})
	})

	describe("System font", () => {
		const window = Dimensions.get("window")

		afterEach(() => jest.mocked(Dimensions.get).mockRestore())

		it.each([
			{ fontScale: 1, lines: 1 },
			{ fontScale: 1.3, lines: 2 },
		])(
			"should show the exercise name in up to $lines line(s) at $fontScale",
			async ({ fontScale, lines }) => {
				jest.spyOn(Dimensions, "get").mockReturnValue({ ...window, fontScale })
				await seedDefaultAndCustomExercises()

				render(<SearchExercises />)

				const name = await screen.findByTestId(
					SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_NAME({ id: squat.id }),
				)
				expect(name.props.numberOfLines).toBe(lines)
			},
		)
	})

	describe("Text Filter", () => {
		it("should filter within the unified list by text and restore all items when cleared", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			const searchInput = screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT,
			)

			// "Exercício" matches all 3 custom exercises (Exercício A, B, C)
			fireEvent.changeText(searchInput, "Exercício")

			await waitForItemCount(3)

			// "Flex" matches only the default exercise "Flexão"
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Flex",
			)

			await waitForItemCount(1)

			// Clearing restores all 8
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"",
			)

			await waitForItemCount(8)
		})

		it("should keep the search field on screen while a new search loads", async () => {
			await asTestableRepository(ExerciseRepo).seed(
				searchExercisesMocks.defaultExercises,
			)
			render(<SearchExercises />)
			await waitForItemCount(5)

			const { getAllExercises } = ExerciseRepo
			let release = () => {}
			const released = new Promise<void>((resolve) => {
				release = resolve
			})
			const searchRequest = jest
				.spyOn(ExerciseRepo, "getAllExercises")
				.mockImplementationOnce(async (params) => {
					await released
					return getAllExercises(params)
				})

			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Flex",
			)
			await waitFor(() => expect(searchRequest).toHaveBeenCalled())

			// Sair da tela fecharia o teclado no meio da digitação
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
			).toBeTruthy()
			expect(
				screen.queryByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeNull()

			await act(async () => release())
			await waitForItemCount(1)
		})

		it("should paginate search results when more than 20 items match (busca + paginação > 20)", async () => {
			const user = await AuthRepo.signInAnonymous({ name: "Test User" })
			for (let i = 1; i <= 15; i++) {
				await ExerciseRepo.createExercise({
					name: `Pull ${i < 10 ? "0" + i : i}`,
					musclesGroups: ["back"],
					bannerUrl: null,
					userId: null,
				})
			}
			for (let i = 1; i <= 10; i++) {
				await ExerciseRepo.createExercise({
					name: `Pull Custom ${i < 10 ? "0" + i : i}`,
					musclesGroups: ["back"],
					bannerUrl: null,
					userId: user.id,
				})
			}

			// Fora da busca, e primeiro na lista: some da tela quando o resultado chega
			const outOfSearch = await ExerciseRepo.createExercise({
				name: "Agachamento",
				musclesGroups: ["legs"],
				bannerUrl: null,
				userId: null,
			})
			const countOutOfSearch = () =>
				screen.queryAllByTestId(
					SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_NAME({
						id: outOfSearch.id,
					}),
				).length

			render(<SearchExercises />)

			await waitForItemCount(20)
			expect(countOutOfSearch()).toBe(1)

			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Pull",
			)

			// A lista anterior também tem 20: sem esperar a busca, o fim da lista seria o dela
			await waitFor(() => expect(countOutOfSearch()).toBe(0))
			await waitForItemCount(20)

			await triggerEndReached()

			await waitForItemCount(25)
		})
	})

	describe("Muscle Group Filter", () => {
		it("should filter within the unified list by muscle group and remove filter when deselected", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			// "legs" matches "Agachamento" (default) + "Exercício A" (custom) = 2
			pressChip("legs")

			await waitForItemCount(2)

			// Deselecting restores all 8
			pressChip("legs")

			await waitForItemCount(8)
		})

		it("should apply text and muscle group filters simultaneously within the unified list", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			// Filter by "chest" → Flexão + Supino = 2
			pressChip("chest")

			await waitForItemCount(2)

			// Add text "Supin" while chest is selected → only Supino = 1
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Supin",
			)

			await waitForItemCount(1)

			// Add text that doesn't match chest exercises → 0
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Agacha",
			)

			await waitForItemCount(0)
		})
	})

	describe("Empty State", () => {
		it("should show 'Exercício não encontrado' when text search returns no results", async () => {
			await asTestableRepository(ExerciseRepo).seed(
				searchExercisesMocks.defaultExercises,
			)

			render(<SearchExercises />)

			await waitForItemCount(5)

			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"xyzabc",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_NOT_FOUND,
					),
				).toBeTruthy()
			})
		})

		it("should show 'Exercício não encontrado' when muscle group filter returns no results", async () => {
			await asTestableRepository(ExerciseRepo).seed(
				searchExercisesMocks.defaultExercises,
			)

			render(<SearchExercises />)

			await waitForItemCount(5)

			// "biceps" does not match any of the 5 default exercises (legs/back/chest only)
			pressChip("biceps")

			await waitFor(() => {
				expect(
					screen.getByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_NOT_FOUND,
					),
				).toBeTruthy()
			})
		})
	})

	describe("Pagination", () => {
		it("should show first 20 items when 25 total exist (page 1 full)", async () => {
			const user = await AuthRepo.signInAnonymous({ name: "Test User" })
			await seedManyExercises(user.id, 15, 10)

			render(<SearchExercises />)

			await waitForItemCount(20)
		})

		it("should load all 25 items after onEndReached (infinite scroll)", async () => {
			const user = await AuthRepo.signInAnonymous({ name: "Test User" })
			await seedManyExercises(user.id, 15, 10)

			render(<SearchExercises />)

			await waitForItemCount(20)

			await triggerEndReached()

			await waitForItemCount(25)
		})

		it("should not show loading indicator after rendering when list is shorter than page size", async () => {
			await asTestableRepository(ExerciseRepo).seed(
				searchExercisesMocks.defaultExercises,
			)
			await AuthRepo.signInAnonymous({ name: "Test User" })

			render(<SearchExercises />)

			await waitForItemCount(5)

			expect(
				screen.queryByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_NEXT_PAGE),
			).toBeFalsy()
		})

		it("should reset pagination and show page 0 after deleting a custom exercise (delete invalida paginação)", async () => {
			const user = await AuthRepo.signInAnonymous({ name: "Test User" })
			const createdExercises: { id: string }[] = []
			for (let i = 1; i <= 25; i++) {
				const ex = await ExerciseRepo.createExercise({
					name: `Custom ${i < 10 ? "0" + i : i}`,
					musclesGroups: ["back"],
					bannerUrl: null,
					userId: user.id,
				})
				createdExercises.push(ex)
			}

			render(<SearchExercises />)

			await waitForItemCount(20)

			await triggerEndReached()

			await waitForItemCount(25)

			// Delete one exercise — should invalidate and reset to page 0
			const { confirmBtn } = await openDeleteModal(createdExercises[0].id)

			await act(async () => {
				fireEvent.press(confirmBtn)
			})

			await waitForItemCount(20)
		})
	})

	describe("Only Custom Filter", () => {
		it("should filter to only custom exercises when 'Meus exercícios' is toggled on", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			fireEvent.press(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER),
			)

			await waitForItemCount(3)
		})

		it("should filter text search within only custom exercises when 'Meus exercícios' is on", async () => {
			await seedDefaultAndCustomExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			// Activate only custom filter
			fireEvent.press(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER),
			)

			await waitForItemCount(3)

			// "Exercício" matches all 3 custom exercises
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Exercício A",
			)

			await waitForItemCount(1)

			// "Flexão" is a default exercise — should not appear
			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Flex",
			)

			await waitForItemCount(0)
		})

		it("should filter by muscle group combined with 'Meus exercícios' (only custom with chest = 2 items)", async () => {
			await seedWithChestExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			fireEvent.press(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER),
			)

			await waitForItemCount(3)

			pressChip("chest")

			await waitForItemCount(2)
		})

		it("should preserve muscle group filter when toggling 'Meus exercícios' off", async () => {
			await seedWithChestExercises()

			render(<SearchExercises />)

			await waitForItemCount(8)

			// Select chest filter first (4 items: 2 default + 2 custom with chest)
			pressChip("chest")

			await waitForItemCount(4)

			// Toggle "Meus exercícios" on → chest + only custom = 2 items
			fireEvent.press(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER),
			)

			await waitForItemCount(2)

			// Toggle "Meus exercícios" off → chest preserved + general list = 4 items
			fireEvent.press(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER),
			)

			await waitForItemCount(4)
		})
	})

	describe("Deletion", () => {
		it("should disable the Add button after the selected exercise is deleted", async () => {
			const { created } = await seedCustomExercise()
			render(<SearchExercises />)

			await waitForItemCount(6)

			// Select the custom exercise
			fireEvent.press(
				screen.getByTestId(
					SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({
						id: created.id,
					}),
				),
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
						.accessibilityState?.disabled,
				).toBeFalsy()
			})

			// Delete the selected exercise
			const { confirmBtn } = await openDeleteModal(created.id)
			await act(async () => {
				fireEvent.press(confirmBtn)
			})

			// Selection should be cleared — ADD button disabled
			await waitFor(() => {
				expect(
					screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
						.accessibilityState?.disabled,
				).toBeTruthy()
			})
		})

		it("should open delete modal when trash button is pressed", async () => {
			const { created } = await seedCustomExercise()
			render(<SearchExercises />)

			// Unified list should show 6 items (5 default + 1 custom)
			await waitForItemCount(6)

			await openDeleteModal(created.id)
			expect(
				screen.getByTestId(
					SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL,
				),
			).toBeTruthy()
		})

		it("should remove exercise from the unified list and close modal on confirm", async () => {
			const { created } = await seedCustomExercise()
			render(<SearchExercises />)

			await waitForItemCount(6)

			const { confirmBtn } = await openDeleteModal(created.id)

			await act(async () => {
				fireEvent.press(confirmBtn)
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM,
					).length,
				).toBe(5)
				expect(
					screen.queryByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
					),
				).toBeFalsy()
			})
		})

		it("should close modal without removing the exercise from the unified list on cancel", async () => {
			const { created } = await seedCustomExercise()
			render(<SearchExercises />)

			await waitForItemCount(6)

			await openDeleteModal(created.id)

			const cancelBtn = screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL,
			)

			fireEvent.press(cancelBtn)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
					),
				).toBeFalsy()
			})

			expect(
				screen.queryAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)
					.length,
			).toBe(6)
		})

		it("should close modal and show error toast on delete failure", async () => {
			const { created } = await seedCustomExercise()
			jest.spyOn(ExerciseRepo, "deleteExercise").mockRejectedValueOnce(
				new Error("Delete failed"),
			)

			render(<SearchExercises />)

			await waitForItemCount(6)

			const { confirmBtn } = await openDeleteModal(created.id)

			await act(async () => {
				fireEvent.press(confirmBtn)
			})

			await waitFor(() => {
				expect(screen.getByTestId(TOAST_ROOT_TEST_ID)).toBeTruthy()
				expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
					"Ocorreu um erro ao deletar o exercício",
				)
				expect(
					screen.queryByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
					),
				).toBeFalsy()
			})
		})

		it("should update the unified list in background after closing modal during loading (success)", async () => {
			const { created } = await seedCustomExercise()

			const originalDeleteExercise = ExerciseRepo.deleteExercise
			let resolveDelete!: () => void
			const pendingDelete = new Promise<void>((resolve) => {
				resolveDelete = resolve
			})
			jest.spyOn(ExerciseRepo, "deleteExercise").mockImplementationOnce(
				async (id: string) => {
					await pendingDelete
					return originalDeleteExercise.call(ExerciseRepo, id)
				},
			)

			render(<SearchExercises />)

			await waitForItemCount(6)

			const { confirmBtn } = await openDeleteModal(created.id)

			fireEvent.press(confirmBtn)

			const cancelBtn = screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL,
			)
			fireEvent.press(cancelBtn)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
					),
				).toBeFalsy()
			})

			expect(
				screen.queryAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)
					.length,
			).toBeGreaterThan(0)

			await act(async () => {
				resolveDelete()
			})

			await waitForItemCount(5)
		})

		it("should show error toast in background after closing modal during loading (error)", async () => {
			const { created } = await seedCustomExercise()

			let rejectDelete!: (err: Error) => void
			const pendingDelete = new Promise<void>((_, reject) => {
				rejectDelete = reject
			})
			jest.spyOn(ExerciseRepo, "deleteExercise").mockReturnValueOnce(pendingDelete)

			render(<SearchExercises />)

			await waitForItemCount(6)

			const { confirmBtn } = await openDeleteModal(created.id)

			fireEvent.press(confirmBtn)

			const cancelBtn = screen.getByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL,
			)
			fireEvent.press(cancelBtn)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
					),
				).toBeFalsy()
			})

			await act(async () => {
				rejectDelete(new Error("Delete failed in background"))
			})

			await waitFor(() => {
				expect(screen.getByTestId(TOAST_ROOT_TEST_ID)).toBeTruthy()
				expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
					"Ocorreu um erro ao deletar o exercício",
				)
			})
		})
	})

	describe("deletion of an exercise that is in a workout", () => {
		afterEach(() => openWorkout(workout.id))

		it("should take only the deleted exercise out of the workout", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout], {
				before: [pullUpInWorkout],
				after: [pushUpInWorkout],
			})

			await renderSearchOverWorkout()
			await waitForWorkoutExercises([
				pullUpInWorkout.id,
				squatInWorkout.id,
				pushUpInWorkout.id,
			])

			await deleteExercise(custom.id)

			await waitForWorkoutExercises([pullUpInWorkout.id, pushUpInWorkout.id])
			expect(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.START_WORKOUT_BUTTON),
			).toBeTruthy()
		})

		it("should keep the workout, empty, when its only exercise is deleted", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout])

			await renderSearchOverWorkout()
			await waitForWorkoutExercises([squatInWorkout.id])

			await deleteExercise(custom.id)

			expect(
				await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE),
			).toBeTruthy()
			expect(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_EXERCISE_BUTTON),
			).toBeTruthy()
		})

		it("should take every copy of a repeated exercise out of the workout", async () => {
			const { custom } = await seedCustomExerciseIn(
				[squatInWorkout, squatInWorkoutCopy],
				{ after: [pushUpInWorkout] },
			)

			await renderSearchOverWorkout()
			await waitForWorkoutExercises([
				squatInWorkout.id,
				squatInWorkoutCopy.id,
				pushUpInWorkout.id,
			])

			await deleteExercise(custom.id)

			await waitForWorkoutExercises([pushUpInWorkout.id])
		})

		it("should take the exercise out of a workout that was opened before", async () => {
			const { custom } = await seedCustomExerciseIn([
				squatInWorkout,
				squatInOtherWorkout,
			])

			// Deixa os exercícios do outro treino no cache
			openWorkout(otherWorkout.id)
			render(<WorkoutDetail />)
			await waitForWorkoutExercises([squatInOtherWorkout.id])
			screen.unmount()

			openWorkout(workout.id)
			await renderSearchOverWorkout()
			await waitForWorkoutExercises([squatInWorkout.id])
			await deleteExercise(custom.id)
			await waitForWorkoutExercises([])
			screen.unmount()

			openWorkout(otherWorkout.id)
			render(<WorkoutDetail />)
			expect(
				await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE),
			).toBeTruthy()
		})

		it("should not change the workout when the deletion fails", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout])
			jest.spyOn(ExerciseRepo, "deleteExercise").mockRejectedValueOnce(
				new Error("Falha simulada"),
			)

			await renderSearchOverWorkout()
			await waitForWorkoutExercises([squatInWorkout.id])

			await deleteExercise(custom.id)

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			await waitForWorkoutExercises([squatInWorkout.id])
			expectInWorkout(custom.id)
		})
	})

	describe("warning about the workouts of the deleted exercise", () => {
		it("should not warn when the exercise is not in a workout", async () => {
			const { custom } = await seedCustomExerciseIn([])

			render(<SearchExercises />)
			await waitForItemCount(6)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBeNull()
		})

		it("should show the name of the only workout, even if it is not the open one", async () => {
			const { custom } = await seedCustomExerciseIn([squatInOtherWorkout])

			render(<SearchExercises />)
			await waitForItemCount(6)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBe(
				"Ele também vai sair do treino Treino de Mobilidade.",
			)
		})

		it("should show how many workouts when there is more than one", async () => {
			const { custom } = await seedCustomExerciseIn([
				squatInWorkout,
				squatInOtherWorkout,
			])

			render(<SearchExercises />)
			await waitForItemCount(6)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBe("Ele também vai sair de 2 treinos.")
		})

		it("should count once a workout that has the exercise repeated", async () => {
			const { custom } = await seedCustomExerciseIn([
				squatInWorkout,
				squatInWorkoutCopy,
			])

			render(<SearchExercises />)
			await waitForItemCount(6)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBe(
				"Ele também vai sair do treino Treino de Força.",
			)
		})

		it("should not count a deleted workout nor one from another user", async () => {
			const { custom } = await seedCustomExerciseIn(
				[squatInWorkout, squatInOtherWorkout],
				{ otherWorkoutUserId: "other-user" },
			)
			await WorkoutRepo.deleteWorkout(workout.id)

			render(<SearchExercises />)
			await waitForItemCount(6)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBeNull()
		})

		it("should update the warning after the exercise leaves the workout", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout])

			await renderSearchOverWorkout()
			await openDeleteModal(custom.id)
			expect(getWorkoutsWarning()).not.toBeNull()
			await cancelDeletion()

			await removeFromWorkout(squatInWorkout.id)
			await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBeNull()
		})

		it("should only allow confirming after the workouts are read", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout])
			const { getWorkoutsByExercise } = WorkoutExerciseRepo
			let release = () => {}
			const released = new Promise<void>((resolve) => {
				release = resolve
			})
			jest.spyOn(
				WorkoutExerciseRepo,
				"getWorkoutsByExercise",
			).mockImplementationOnce(async (params) => {
				await released
				return getWorkoutsByExercise(params)
			})

			render(<SearchExercises />)
			await waitForItemCount(6)
			pressDeleteButton(custom.id)

			expect(isConfirmDeletionDisabled()).toBe(true)
			expect(getWorkoutsWarning()).toBeNull()
			await cancelDeletion()

			pressDeleteButton(custom.id)
			expect(isConfirmDeletionDisabled()).toBe(true)
			await act(async () => release())

			await waitFor(() => expect(isConfirmDeletionDisabled()).toBe(false))
			expect(getWorkoutsWarning()).toBe(
				"Ele também vai sair do treino Treino de Força.",
			)
		})

		it("should warn without a toast, and still delete, when the workouts cannot be read", async () => {
			const { custom } = await seedCustomExerciseIn([squatInWorkout])
			jest.spyOn(
				WorkoutExerciseRepo,
				"getWorkoutsByExercise",
			).mockRejectedValueOnce(new Error("Falha simulada"))

			render(<SearchExercises />)
			await waitForItemCount(6)
			const { confirmBtn } = await openDeleteModal(custom.id)

			expect(getWorkoutsWarning()).toBe(
				"Se ele estiver em algum treino, também vai sair dele.",
			)
			expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeNull()

			await act(async () => {
				fireEvent.press(confirmBtn)
			})
			await waitForItemCount(5)
		})
	})

	describe("exercises already in the workout", () => {
		beforeEach(async () => {
			await asTestableRepository(ExerciseRepo).seed(
				searchExercisesMocks.defaultExercises,
			)
		})

		it("should mark the exercise in the workout and keep the others selectable", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInWorkout])

			render(<SearchExercises />)
			await waitForItemCount(5)

			expectInWorkout(squat.id)
			expect(getInWorkoutItem(squat.id).props.accessibilityLabel).toBe(
				"Agachamento, já está no treino",
			)
			expectAvailable(pullUp.id)
			toggleExercise(pullUp.id)
			expectAddButtonEnabled()
		})

		it("should keep available an exercise that is only in another workout", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInOtherWorkout])

			render(<SearchExercises />)
			await waitForItemCount(5)

			expectAvailable(squat.id)
		})

		it("should keep available an exercise with the same name of one in the workout", async () => {
			await asTestableRepository(ExerciseRepo).seed([squatNamesake])
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInWorkout])

			render(<SearchExercises />)
			await waitForItemCount(6)

			expectInWorkout(squat.id)
			expectAvailable(squatNamesake.id)
		})

		it("should mark a custom exercise and still allow editing and deleting it", async () => {
			const custom = await createCustomExerciseInWorkout()

			render(<SearchExercises />)
			await waitForItemCount(6)
			expectInWorkout(custom.id)

			await renameExercise(custom.id, "Nome novo")
			await waitFor(() => {
				expect(
					screen.getByTestId(
						SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_NAME({
							id: custom.id,
						}),
					).props.children,
				).toBe("Nome novo")
			})
			expectInWorkout(custom.id)

			const { confirmBtn } = await openDeleteModal(custom.id)
			await act(async () => {
				fireEvent.press(confirmBtn)
			})
			await waitForItemCount(5)
		})

		it("should keep the mark when searching and filtering, without reading the workout again", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInWorkout])
			const getExercisesByWorkout = jest.spyOn(
				WorkoutExerciseRepo,
				"getExercisesByWorkout",
			)

			render(<SearchExercises />)
			await waitForItemCount(5)

			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"Agacha",
			)
			await waitForItemCount(1)
			expectInWorkout(squat.id)

			fireEvent.changeText(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.SEARCH_INPUT),
				"",
			)
			await waitForItemCount(5)
			pressChip("legs")
			await waitForItemCount(1)
			expectInWorkout(squat.id)

			expect(getExercisesByWorkout).toHaveBeenCalledTimes(1)
		})

		it("should mark an exercise loaded in the second page", async () => {
			await seedManyExercises("other-user", 16, 0)
			const lastExercise = await ExerciseRepo.createExercise({
				...squatNamesake,
				name: "Zancada",
			})
			await asTestableRepository(WorkoutExerciseRepo).seed([
				{ ...squatInWorkout, exerciseId: lastExercise.id },
			])

			render(<SearchExercises />)
			await waitForItemCount(20)
			expect(queryInWorkoutItem(lastExercise.id)).toBeFalsy()

			await triggerEndReached()
			await waitForItemCount(22)

			expectInWorkout(lastExercise.id)
		})

		it("should stay loading until the exercises of the workout are read", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInWorkout])
			const { getExercisesByWorkout } = WorkoutExerciseRepo
			let release = () => {}
			const released = new Promise<void>((resolve) => {
				release = resolve
			})
			jest.spyOn(WorkoutExerciseRepo, "getExercisesByWorkout").mockImplementationOnce(
				async (workoutId) => {
					await released
					return getExercisesByWorkout(workoutId)
				},
			)

			render(<SearchExercises />)
			await waitFor(() => {
				expect(queryClient.isFetching({ queryKey: ["exercises"] })).toBe(0)
			})
			expect(
				screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_STATE),
			).toBeTruthy()

			await act(async () => release())
			await waitForItemCount(5)
			expectInWorkout(squat.id)
		})

		it("should open the list without marks when the exercises of the workout cannot be read", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([squatInWorkout])
			jest.spyOn(
				WorkoutExerciseRepo,
				"getExercisesByWorkout",
			).mockRejectedValueOnce(new Error("Falha simulada"))

			render(<SearchExercises />)
			await waitForItemCount(5)

			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				"Ocorreu um erro ao buscar os exercícios do treino",
			)
			expectAvailable(squat.id)
			toggleExercise(squat.id)
			expectAddButtonEnabled()
		})

		it("should release a duplicated exercise only when its last copy is removed", async () => {
			await asTestableRepository(WorkoutRepo).seed([workout])
			await asTestableRepository(WorkoutExerciseRepo).seed([
				squatInWorkout,
				squatInWorkoutCopy,
			])

			render(
				<>
					<WorkoutDetail />
					<SearchExercises />
				</>,
			)
			await waitForItemCount(5)
			expectInWorkout(squat.id)

			await removeFromWorkout(squatInWorkout.id)
			expectInWorkout(squat.id)

			await removeFromWorkout(squatInWorkoutCopy.id)
			await waitFor(() => expect(isMarked(squat.id)).toBe(false))
			expectAvailable(squat.id)
		})
	})

	it("should show each default exercise only once after opening the app twice", async () => {
		// O mock do jest-expo não segue a assinatura do getSize desta versão do RN
		jest.spyOn(Image, "getSize").mockImplementation((_uri, onSuccess) => {
			onSuccess?.(320, 240)
			return Promise.resolve({ width: 320, height: 240 })
		})
		const openApp = () =>
			render(
				<AppStart>
					<SearchExercises />
				</AppStart>,
			)

		openApp()
		await waitForItemCount(catalog.length)

		screen.unmount()
		queryClient.clear()
		openApp()
		await waitForItemCount(catalog.length)
	})

	it("should not carry the image state of an exercise to the next one shown in the same card", async () => {
		const { exercisesByBanner, BROKEN_BANNER_URL } = searchExercisesMocks
		const [firstExercise] = exercisesByBanner
		const lastExercise = exercisesByBanner[exercisesByBanner.length - 1]
		jest.spyOn(Image, "getSize").mockImplementation((uri, onSuccess, onFailure) => {
			if (uri === BROKEN_BANNER_URL) onFailure?.(new Error("404"))
			else onSuccess?.(320, 240)
			return Promise.resolve({ width: 320, height: 240 })
		})
		await asTestableRepository(ExerciseRepo).seed(exercisesByBanner)

		render(<SearchExercises />)
		await waitForItemCount(20)
		expect(queryExerciseImage(firstExercise.id)).toBeNull()

		recycleCardsOutOfScreen()
		const firstPageEnd = getExercisesEndOffset()
		await triggerEndReached()
		await waitFor(() =>
			expect(getExercisesEndOffset()).toBeGreaterThan(firstPageEnd),
		)
		scrollExercisesTo(getExercisesEndOffset())

		// O card do primeiro exercício saiu da tela e agora mostra outro
		await waitFor(() => expect(queryToggleButton(firstExercise.id)).toBeNull())
		await waitFor(() =>
			expect(queryExerciseImage(lastExercise.id)?.props.source).toEqual({
				uri: lastExercise.bannerUrl,
			}),
		)

		scrollExercisesTo(0)

		await waitFor(() => expect(queryToggleButton(firstExercise.id)).toBeTruthy())
		expect(queryExerciseImage(firstExercise.id)).toBeNull()
	})

	describe("error handling", () => {
		it("should show error toast when deleting an exercise fails (natural error)", async () => {
			const { created } = await seedCustomExercise()

			render(<SearchExercises />)

			await waitForItemCount(6)

			const { confirmBtn } = await openDeleteModal(created.id)

			await asTestableRepository(ExerciseRepo).clear()

			await act(async () => {
				fireEvent.press(confirmBtn)
			})

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				"Exercício não encontrado",
			)
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

// Cadastra o catálogo antes de abrir a tela, como o layout raiz do app
function AppStart({ children }: PropsWithChildren) {
	const { isSeeding } = useDatabaseSeed()
	return isSeeding ? null : children
}

function getInWorkoutItem(id: string) {
	return screen.getByTestId(
		SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IN_WORKOUT({ id }),
	)
}

function queryInWorkoutItem(id: string) {
	return screen.queryByTestId(
		SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IN_WORKOUT({ id }),
	)
}

function isMarked(id: string) {
	return queryInWorkoutItem(id) !== null
}

function queryToggleButton(id: string) {
	return screen.queryByTestId(
		SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({ id }),
	)
}

function expectInWorkout(id: string) {
	expect(queryInWorkoutItem(id)).toBeTruthy()
	expect(queryToggleButton(id)).toBeFalsy()
}

function expectAvailable(id: string) {
	expect(queryInWorkoutItem(id)).toBeFalsy()
	expect(queryToggleButton(id)).toBeTruthy()
}

function toggleExercise(id: string) {
	fireEvent.press(
		screen.getByTestId(
			SEARCH_EXERCISES_SCREEN_TEST_IDS.TOGGLE_EXERCISE_BUTTON({ id }),
		),
	)
}

function expectAddButtonEnabled() {
	expect(
		screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.ADD_BUTTON).props
			.accessibilityState?.disabled,
	).toBeFalsy()
}

async function createCustomExerciseInWorkout() {
	const user = await AuthRepo.signInAnonymous({ name: "Test User" })
	const custom = await ExerciseRepo.createExercise({
		...searchExercisesMocks.userExercisesBase[0],
		userId: user.id,
	})
	await asTestableRepository(WorkoutExerciseRepo).seed([
		{ ...squatInWorkout, exerciseId: custom.id },
	])
	return custom
}

async function renameExercise(id: string, name: string) {
	fireEvent.press(
		screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id })),
	)
	fireEvent.changeText(
		await screen.findByTestId(CREATE_EXERCISE_MODAL_TEST_IDS.NAME_INPUT),
		name,
	)
	await waitFor(() => {
		expect(
			screen.getByTestId(CREATE_EXERCISE_MODAL_TEST_IDS.SUBMIT_BUTTON).props
				.accessibilityState?.disabled,
		).toBeFalsy()
	})
	await act(async () => {
		fireEvent.press(screen.getByTestId(CREATE_EXERCISE_MODAL_TEST_IDS.SUBMIT_BUTTON))
	})
}

async function removeFromWorkout(workoutExerciseId: string) {
	const deleteButtonId = WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({
		id: workoutExerciseId,
	})
	fireEvent.press(await screen.findByTestId(deleteButtonId))
	const confirmButton = await screen.findByTestId(
		WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
	)
	await act(async () => {
		fireEvent.press(confirmButton)
	})
	// Conta os elementos: imprimir o elemento na falha é lento e esgotaria o waitFor
	await waitFor(() => expect(screen.queryAllByTestId(deleteButtonId).length).toBe(0))
}

function waitForItemCount(count: number) {
	return waitFor(() => {
		expect(
			screen.queryAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)
				.length,
		).toBe(count)
	})
}

async function seedDefaultAndCustomExercises() {
	await asTestableRepository(ExerciseRepo).seed(searchExercisesMocks.defaultExercises)
	const user = await AuthRepo.signInAnonymous({ name: "Test User" })
	for (const base of searchExercisesMocks.userExercisesBase) {
		await ExerciseRepo.createExercise({ ...base, userId: user.id })
	}
	return { user }
}

async function seedCustomExercise() {
	await asTestableRepository(ExerciseRepo).seed(searchExercisesMocks.defaultExercises)
	const user = await AuthRepo.signInAnonymous({ name: "Test User" })
	const created = await ExerciseRepo.createExercise({
		...searchExercisesMocks.userExercisesBase[0],
		userId: user.id,
	})
	return { user, created }
}

type SeedCustomExerciseOptions = {
	before?: WorkoutExerciseModel[]
	after?: WorkoutExerciseModel[]
	otherWorkoutUserId?: string
}

// Troca o exercício das ligações recebidas pelo exercício próprio. `before` e `after` são os
// outros exercícios, na ordem do treino
async function seedCustomExerciseIn(
	links: WorkoutExerciseModel[],
	{ before = [], after = [], otherWorkoutUserId }: SeedCustomExerciseOptions = {},
) {
	const { user, created: custom } = await seedCustomExercise()
	await asTestableRepository(WorkoutRepo).seed([
		{ ...workout, userId: user.id },
		{ ...otherWorkout, userId: otherWorkoutUserId ?? user.id },
	])
	await asTestableRepository(WorkoutExerciseRepo).seed([
		...before,
		...links.map((link) => ({ ...link, exerciseId: custom.id })),
		...after,
	])
	return { custom }
}

function openWorkout(workoutId: string) {
	jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId })
}

// Como no app, em que a busca abre por cima dos detalhes do treino
async function renderSearchOverWorkout() {
	render(
		<>
			<WorkoutDetail />
			<SearchExercises />
		</>,
	)
	await waitForItemCount(6)
}

function waitForWorkoutExercises(workoutExerciseIds: string[]) {
	const editButtonId = WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON
	return waitFor(() => {
		expect(
			screen
				.queryAllByTestId(new RegExp(`^${editButtonId({ id: "" })}`))
				.map(({ props }) => props.testID),
		).toEqual(workoutExerciseIds.map((id) => editButtonId({ id })))
	})
}

function pressDeleteButton(id: string) {
	fireEvent.press(
		screen.getByTestId(
			SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id }),
		),
	)
}

function isConfirmDeletionDisabled() {
	return Boolean(
		screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM)
			.props.accessibilityState?.disabled,
	)
}

async function openDeleteModal(id: string) {
	pressDeleteButton(id)
	// "Remover" só habilita depois da busca dos treinos do exercício
	await waitFor(() => expect(isConfirmDeletionDisabled()).toBe(false))
	return {
		confirmBtn: screen.getByTestId(
			SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
		),
	}
}

async function deleteExercise(id: string) {
	const { confirmBtn } = await openDeleteModal(id)
	await act(async () => {
		fireEvent.press(confirmBtn)
	})
}

async function cancelDeletion() {
	fireEvent.press(
		screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CANCEL),
	)
	await waitFor(() => {
		expect(
			screen.queryAllByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_CONFIRM,
			).length,
		).toBe(0)
	})
}

function getWorkoutsWarning(): string | null {
	const warning = screen.queryByTestId(
		SEARCH_EXERCISES_SCREEN_TEST_IDS.DELETE_EXERCISE_MODAL_WARNING,
	)
	return warning?.props.children ?? null
}

function pressChip(muscleGroup: string) {
	fireEvent.press(
		screen.getByTestId(
			SEARCH_EXERCISES_SCREEN_TEST_IDS.CATEGORY_CHIP({ muscleGroup }),
		),
	)
}

function queryExerciseImage(id: string) {
	return screen.queryByTestId(
		SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IMAGE({ id }),
	)
}

// Nos testes a lista desenha todos os itens (jest.setup.ts). Aqui ela volta a desenhar só os
// que cabem na tela, como no app, e reaproveita os cards dos outros
function recycleCardsOutOfScreen() {
	act(() => {
		getExercisesRecycler().updateRenderAheadOffset(0)
	})
}

function getExercisesRecycler(): NonNullable<
	FlashList<ExerciseModel>["recyclerlistview_unsafe"]
> {
	// A primeira é a dos exercícios; a outra é a dos filtros, dentro do cabeçalho dela
	const [list] = screen.UNSAFE_getAllByType(FlashList)
	return list.instance.recyclerlistview_unsafe
}

function getExercisesEndOffset() {
	const recycler = getExercisesRecycler()
	return recycler.getContentDimension().height - recycler.getRenderedSize().height
}

function scrollExercisesTo(y: number) {
	fireEvent.scroll(screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_LIST), {
		nativeEvent: { contentOffset: { x: 0, y } },
	})
}

async function triggerEndReached() {
	const list = screen.getByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_LIST)
	await act(async () => {
		list.props.onEndReached()
	})
}

async function seedManyExercises(
	userId: string,
	defaultCount: number,
	customCount: number,
) {
	for (let i = 1; i <= defaultCount; i++) {
		await ExerciseRepo.createExercise({
			name: `Default ${i < 10 ? "0" + i : i}`,
			musclesGroups: ["back"],
			bannerUrl: null,
			userId: null,
		})
	}
	for (let i = 1; i <= customCount; i++) {
		await ExerciseRepo.createExercise({
			name: `Custom ${i < 10 ? "0" + i : i}`,
			musclesGroups: ["back"],
			bannerUrl: null,
			userId,
		})
	}
}

async function seedWithChestExercises() {
	const user = await AuthRepo.signInAnonymous({ name: "Test User" })
	// 5 default: 2 with chest, 3 with other
	await asTestableRepository(ExerciseRepo).seed([
		{
			id: "d1",
			name: "Flexão",
			musclesGroups: ["chest"],
			bannerUrl: null,
			userId: null,
		},
		{
			id: "d2",
			name: "Supino",
			musclesGroups: ["chest"],
			bannerUrl: null,
			userId: null,
		},
		{
			id: "d3",
			name: "Agachamento",
			musclesGroups: ["legs"],
			bannerUrl: null,
			userId: null,
		},
		{
			id: "d4",
			name: "Barra Fixa",
			musclesGroups: ["back"],
			bannerUrl: null,
			userId: null,
		},
		{
			id: "d5",
			name: "Remada",
			musclesGroups: ["back"],
			bannerUrl: null,
			userId: null,
		},
	])
	// 3 custom: 2 with chest, 1 with other
	await ExerciseRepo.createExercise({
		name: "Custom Chest A",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: user.id,
	})
	await ExerciseRepo.createExercise({
		name: "Custom Chest B",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: user.id,
	})
	await ExerciseRepo.createExercise({
		name: "Custom Legs",
		musclesGroups: ["legs"],
		bannerUrl: null,
		userId: user.id,
	})
}
