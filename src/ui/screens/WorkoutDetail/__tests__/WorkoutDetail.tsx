import { act, asTestableRepository, fireEvent, render, screen, waitFor } from "@/tests"
import { WorkoutDetail } from "../WorkoutDetail"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../constants"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { ExerciseRepo } from "@/repos/Exercise"
import { SearchExercises } from "@/screens/SearchExercises"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "@/screens/SearchExercises/constants"
import { IconX } from "@/components/core/Icon/components/IconX"
import { workoutDetailMocks } from "../__mocks__/workoutDetailMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { useAddWorkoutExerciseContext } from "@/providers/addWorkoutExercise"
import React, { useEffect, useState } from "react"
import { AccessibilityInfo, Button, Modal, TouchableWithoutFeedback } from "react-native"
import { ExerciseModel } from "@/domains/Exercise"
import { AppError } from "@/errors"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"

const IDS = WORKOUT_DETAIL_SCREEN_TEST_IDS
const REOPEN_BUTTON_ID = "reopen-workout-detail"
const [pushUp, benchPress] = workoutDetailMocks.catalog
const [pushUpInWorkout] = workoutDetailMocks.exercisesWithSets

const mockPush = jest.fn()
const mockBack = jest.fn()

jest.mocked(useRouter).mockReturnValue({
	push: mockPush,
	back: mockBack,
} as unknown as Router)

jest.mocked(useLocalSearchParams).mockReturnValue({
	workoutId: workoutDetailMocks.workout.id,
})

describe("Workout Detail Screen (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await asTestableRepository(ExerciseRepo).clear()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			back: mockBack,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({
			workoutId: workoutDetailMocks.workout.id,
		})
		await asTestableRepository(WorkoutRepo).seed([workoutDetailMocks.workout])
	})

	it("should show loading state on start", () => {
		render(<WorkoutDetail />)
		expect(
			screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.LOADING_STATE),
		).toBeTruthy()
	})

	it("should show empty state when workout has no exercises", async () => {
		render(<WorkoutDetail />)
		expect(
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE),
		).toBeTruthy()
	})

	it("should hide start workout button when there are no exercises", async () => {
		render(<WorkoutDetail />)
		await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)
		expect(
			screen.queryByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.START_WORKOUT_BUTTON),
		).toBeFalsy()
	})

	it("should show exercises after loading", async () => {
		await asTestableRepository(WorkoutExerciseRepo).seed([
			{ ...workoutDetailMocks.exercises[0], id: "we-1" },
			{ ...workoutDetailMocks.exercises[1], id: "we-2" },
		])

		render(<WorkoutDetail />)

		const items = await screen.findAllByTestId(
			WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM,
		)
		expect(items.length).toBe(2)
	})

	it("should show start workout button when exercises exist", async () => {
		await asTestableRepository(WorkoutExerciseRepo).seed([
			{ ...workoutDetailMocks.exercises[0], id: "we-1" },
		])

		render(<WorkoutDetail />)

		await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

		expect(
			screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.START_WORKOUT_BUTTON),
		).toBeTruthy()
	})

	describe("add exercise modal", () => {
		it("should open modal when add exercise button is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)

			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_EXERCISE_BUTTON),
			)

			expect(
				await screen.findByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
				),
			).toBeTruthy()
		})

		it("should close modal when cancel button is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)

			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_EXERCISE_BUTTON),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CANCEL_BUTTON)
			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CANCEL_BUTTON),
			)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
					),
				).toBeFalsy()
			})
		})

		it("should navigate to search exercises and close modal when search button is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)

			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_EXERCISE_BUTTON),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
			)
			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
				),
			)

			expect(mockPush).toHaveBeenCalledWith({
				pathname: "/(application)/workout/[workoutId]/searchExercises",
				params: { workoutId: workoutDetailMocks.workout.id },
			})
		})

		it("should open modal automatically when context has a selected exercise", async () => {
			function WorkoutDetailWithExercise({
				exercise,
			}: {
				exercise: ExerciseModel
			}) {
				const { addWorkoutExercise } = useAddWorkoutExerciseContext()
				useEffect(() => {
					addWorkoutExercise(exercise)
				}, [])
				return <WorkoutDetail />
			}

			render(
				<WorkoutDetailWithExercise
					exercise={workoutDetailMocks.exercises[0] as unknown as ExerciseModel}
				/>,
			)

			expect(
				await screen.findByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
				),
			).toBeTruthy()
		})

		it("should keep confirm button disabled until all fields are filled", async () => {
			function WorkoutDetailWithExercise({
				exercise,
			}: {
				exercise: ExerciseModel
			}) {
				const { addWorkoutExercise } = useAddWorkoutExerciseContext()
				useEffect(() => {
					addWorkoutExercise(exercise)
				}, [])
				return <WorkoutDetail />
			}

			render(
				<WorkoutDetailWithExercise
					exercise={workoutDetailMocks.exercises[0] as unknown as ExerciseModel}
				/>,
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON)

			expect(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON)
					.props.accessibilityState?.disabled,
			).toBeTruthy()

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"3",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT),
				"10",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT),
				"60",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeFalsy()
			})
		})

		it("should add exercise to workout, show it in the list and close modal on valid form submission", async () => {
			function WorkoutDetailWithExercise({
				exercise,
			}: {
				exercise: ExerciseModel
			}) {
				const { addWorkoutExercise } = useAddWorkoutExerciseContext()
				useEffect(() => {
					addWorkoutExercise(exercise)
				}, [])
				return <WorkoutDetail />
			}

			render(
				<WorkoutDetailWithExercise
					exercise={workoutDetailMocks.exercises[0] as unknown as ExerciseModel}
				/>,
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"3",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT),
				"10",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT),
				"60",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeFalsy()
			})

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CONFIRM_BUTTON),
				)
			})

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
					),
				).toBeFalsy()
			})
			expect(
				(await screen.findAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM))
					.length,
			).toBe(1)
		})
	})

	describe("add exercise chosen in the search", () => {
		beforeEach(async () => {
			await asTestableRepository(ExerciseRepo).seed(workoutDetailMocks.catalog)
		})

		it("should open the modal with the exercise chosen in the search", async () => {
			await renderWithSearch()
			expect(queryModal()).toBeFalsy()

			await chooseInSearch(pushUp.id)

			expectSelectedExercise(pushUp.name)
		})

		it.each([
			["adding", () => addExercise()],
			["canceling", () => press(IDS.ADD_CANCEL_BUTTON)],
			["pressing the X", () => pressCloseIcon()],
			["pressing outside", () => pressOutsideModal()],
			["the Android back button", () => pressAndroidBack()],
		])("should open the modal empty after %s", async (_name, closeModal) => {
			await renderWithSearch()
			await chooseInSearch(pushUp.id)
			fillSets()

			await closeModal()
			await waitForModalToClose()

			await openAddModal()
			await expectEmptyForm()
		})

		it("should open the modal empty after editing an exercise", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([pushUpInWorkout])
			await renderWithSearch()
			press(IDS.EDIT_EXERCISE_BUTTON({ id: pushUpInWorkout.id }))
			await waitFor(() => expectSelectedExercise(pushUp.name))

			press(IDS.ADD_CANCEL_BUTTON)
			await waitForModalToClose()

			await openAddModal()
			await expectEmptyForm()
		})

		it("should not open the modal when a workout is opened after adding", async () => {
			await renderWithSearch()
			await chooseInSearch(pushUp.id)
			await addExercise()
			await waitForModalToClose()

			press(REOPEN_BUTTON_ID)

			await waitForExerciseCount(1)
			expect(queryModal()).toBeFalsy()
		})

		it("should mark the exercise in the search after adding it", async () => {
			await renderWithSearch()
			await chooseInSearch(pushUp.id)

			await addExercise()

			expect(
				await screen.findByTestId(
					SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM_IN_WORKOUT(pushUp),
				),
			).toBeTruthy()
		})

		it("should add again an exercise that was removed", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([pushUpInWorkout])
			await renderWithSearch()
			await removeExercise(pushUpInWorkout.id)
			await screen.findByTestId(IDS.EMPTY_STATE)

			await chooseInSearch(pushUp.id)
			await expectEmptySets()
			await addExercise()

			await waitForModalToClose()
			await waitForExerciseCount(1)
		})

		describe("saving", () => {
			it("should not accept another press nor close while saving", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				const { release, addExerciseSpy } = holdAdd()

				await addExercise()
				await waitForDisabled(IDS.ADD_CONFIRM_BUTTON)
				press(IDS.ADD_CONFIRM_BUTTON)
				press(IDS.ADD_CANCEL_BUTTON)
				press(IDS.SEARCH_EXERCISES_BUTTON)
				pressCloseIcon()
				pressOutsideModal()
				pressAndroidBack()
				await waitForCloseAnimation()

				expect(queryModal()).toBeTruthy()
				expectSelectedExercise(pushUp.name)
				expect(isDisabled(IDS.ADD_CANCEL_BUTTON)).toBeTruthy()
				expect(mockPush).not.toHaveBeenCalled()

				await act(async () => release())
				await waitForModalToClose()
				await waitForExerciseCount(1)
				expect(addExerciseSpy).toHaveBeenCalledTimes(1)
			})

			it("should add only once when pressed twice before the loading appears", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				fillSets()
				await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)

				await act(async () => {
					press(IDS.ADD_CONFIRM_BUTTON)
					press(IDS.ADD_CONFIRM_BUTTON)
				})

				await waitForModalToClose()
				await waitForExerciseCount(1)
				await openAddModal()
				expect(queryError()).toBeFalsy()
			})

			it("should open the modal without errors after a press that arrives late", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				fillSets()
				await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)

				await pressAgainAfterClosing(IDS.ADD_CONFIRM_BUTTON)

				await waitForModalToClose()
				await waitForExerciseCount(1)
				await openAddModal()
				await expectEmptyForm()
			})

			it("should not close when canceled before the loading appears", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				const { release } = holdAdd({ shouldFail: true })
				fillSets()
				await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)

				// A gravação começa, mas o botão de cancelar ainda não foi desabilitado
				await act(async () => {
					press(IDS.ADD_CONFIRM_BUTTON)
					await waitForPendingPromises()
					press(IDS.ADD_CANCEL_BUTTON)
				})
				expect(queryModal()).toBeTruthy()

				await act(async () => release())
				await waitFor(() => expect(queryError()).toBeTruthy())
			})
		})

		describe("failure", () => {
			it("should tell that the exercise is already in the workout and keep the fields", async () => {
				await asTestableRepository(WorkoutExerciseRepo).seed([pushUpInWorkout])
				// Sem essa leitura, a busca não marca o exercício e deixa escolhê-lo
				jest.spyOn(
					WorkoutExerciseRepo,
					"getExercisesByWorkout",
				).mockRejectedValueOnce(new Error("Falha simulada"))
				const announce = jest.spyOn(
					AccessibilityInfo,
					"announceForAccessibility",
				)
				await renderWithSearch()
				await chooseInSearch(pushUp.id)

				await addExercise()

				await waitForError("Este exercício já está no treino.")
				expect(announce).toHaveBeenCalledWith("Este exercício já está no treino.")
				expectSelectedExercise(pushUp.name)
				expectSets({ series: "3", reps: "10", rest: "60" })
				expect(screen.getAllByTestId(IDS.EXERCISE_ITEM).length).toBe(1)
			})

			it("should show the generic error in the modal, without a toast, and allow trying again", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				mockAddFailure()

				await addExercise()

				await waitForError("Erro ao adicionar. Tente de novo.")
				expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeFalsy()
				expectSets({ series: "3", reps: "10", rest: "60" })

				await act(async () => press(IDS.ADD_CONFIRM_BUTTON))
				await waitForModalToClose()
				await waitForExerciseCount(1)
			})

			it("should hide the error while trying again", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				mockAddFailure()
				await addExercise()
				await waitForError("Erro ao adicionar. Tente de novo.")
				const { release } = holdAdd()

				await act(async () => press(IDS.ADD_CONFIRM_BUTTON))

				await waitForAbsence(IDS.ADD_ERROR)
				expect(queryModal()).toBeTruthy()
				await act(async () => release())
				await waitForModalToClose()
			})

			it("should hide the error when the modal is opened again", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				mockAddFailure()
				await addExercise()
				await waitForError("Erro ao adicionar. Tente de novo.")

				press(IDS.ADD_CANCEL_BUTTON)
				await waitForModalToClose()
				await openAddModal()

				expect(queryError()).toBeFalsy()
			})

			it("should hide the error when another exercise is chosen in the search", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				mockAddFailure()
				await addExercise()
				await waitForError("Erro ao adicionar. Tente de novo.")

				press(IDS.SEARCH_EXERCISES_BUTTON)
				await waitForModalToClose()
				expect(mockPush).toHaveBeenCalledTimes(1)
				await chooseInSearch(benchPress.id)

				expect(queryError()).toBeFalsy()
				expectSelectedExercise(benchPress.name)
			})
		})
	})

	describe("reps goal", () => {
		it.each(["0", "-5", "10.5", "1000", "1e2"])(
			"should not accept %s as the goal",
			async (reps) => {
				await openEditModal(workoutDetailMocks.exercisesWithSets[0])
				await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)

				fireEvent.changeText(screen.getByTestId(IDS.REPS_INPUT), reps)

				await waitForDisabled(IDS.SAVE_CONFIRM_BUTTON)
				expect(screen.getByTestId(IDS.REPS_ERROR)).toBeTruthy()
			},
		)

		it("should accept a goal of up to 3 digits", async () => {
			await openEditModal(workoutDetailMocks.exercisesWithSets[0])

			fireEvent.changeText(screen.getByTestId(IDS.REPS_INPUT), "999")

			await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)
			expect(screen.queryByTestId(IDS.REPS_ERROR)).toBeFalsy()
		})

		it("should tell why an old goal does not let the exercise be saved", async () => {
			await openEditModal(workoutDetailMocks.exerciseWithOldGoal)

			expect(await screen.findByTestId(IDS.REPS_ERROR)).toBeTruthy()
			expect(isDisabled(IDS.SAVE_CONFIRM_BUTTON)).toBe(true)
		})
	})

	describe("workout with a duplicated exercise", () => {
		beforeEach(async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed(
				workoutDetailMocks.duplicatedExercise,
			)
		})

		it("should show both copies and keep the other when one is removed", async () => {
			const [original, copy] = workoutDetailMocks.duplicatedExercise
			render(<WorkoutDetail />)
			await waitForExerciseCount(2)

			await removeExercise(original.id)

			await waitForExerciseCount(1)
			press(IDS.EDIT_EXERCISE_BUTTON({ id: copy.id }))
			await waitFor(() => expectSets({ series: "1", reps: "5", rest: "30" }))
		})
	})

	describe("edit exercise", () => {
		beforeEach(async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
			])
		})

		it("should open edit modal with pre-filled values when edit button is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT).props
						.value,
				).toBe("1")
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT).props
						.value,
				).toBe("10")
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT).props
						.value,
				).toBe("60")
			})
		})

		it("should hide search exercises button in edit mode", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			expect(
				screen.queryByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
				),
			).toBeFalsy()
		})

		it("should keep save button disabled when series is set to an invalid value", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"0",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeTruthy()
			})
		})

		it("should enable save button when all fields have valid values", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"3",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT),
				"10",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT),
				"60",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeFalsy()
			})
		})

		it("should close edit modal after saving with valid values", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"3",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT),
				"12",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT),
				"90",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeFalsy()
			})

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON,
					),
				)
			})

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON,
					),
				).toBeFalsy()
			})
		})

		it("should open the add modal without errors after a press on save that arrives late", async () => {
			render(<WorkoutDetail />)
			await waitForExerciseCount(1)
			press(IDS.EDIT_EXERCISE_BUTTON({ id: pushUpInWorkout.id }))
			await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)

			await pressAgainAfterClosing(IDS.SAVE_CONFIRM_BUTTON)

			await waitForModalToClose()
			await openAddModal()
			await expectEmptyForm()
		})

		it("should not accept another press on save while saving", async () => {
			let release = () => {}
			const updateExerciseSets = jest
				.spyOn(WorkoutExerciseRepo, "updateExerciseSets")
				.mockImplementationOnce(
					() =>
						new Promise((resolve) => {
							release = resolve
						}),
				)
			render(<WorkoutDetail />)
			await waitForExerciseCount(1)
			press(IDS.EDIT_EXERCISE_BUTTON({ id: pushUpInWorkout.id }))
			await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)

			await act(async () => press(IDS.SAVE_CONFIRM_BUTTON))
			await waitForDisabled(IDS.SAVE_CONFIRM_BUTTON)
			await act(async () => press(IDS.SAVE_CONFIRM_BUTTON))

			expect(updateExerciseSets).toHaveBeenCalledTimes(1)
			await act(async () => release())
			await waitForModalToClose()
		})

		it("should close edit modal without changing data when cancel is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_CANCEL_BUTTON),
			)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON,
					),
				).toBeFalsy()
			})

			expect(
				screen.queryAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)
					.length,
			).toBe(1)
		})
	})

	describe("delete exercise", () => {
		it("should open delete modal when delete button is pressed", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
			])

			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			expect(
				await screen.findByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
				),
			).toBeTruthy()
		})

		it("should close delete modal without removing exercise when cancel is pressed", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
				workoutDetailMocks.exercisesWithSets[1],
			])

			render(<WorkoutDetail />)
			await screen.findAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
			)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CANCEL_BUTTON,
				),
			)

			await waitFor(() => {
				expect(
					screen.queryByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
					),
				).toBeFalsy()
			})

			expect(
				screen.queryAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)
					.length,
			).toBe(2)
		})

		it("should remove exercise from list after confirming deletion", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
				workoutDetailMocks.exercisesWithSets[1],
			])

			render(<WorkoutDetail />)
			await screen.findAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
			)

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
					),
				)
			})

			await waitFor(() => {
				expect(
					screen.queryAllByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)
						.length,
				).toBe(1)
			})
		})

		it("should show empty state after deleting the last exercise", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
			])

			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
			)

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
					),
				)
			})

			expect(
				await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE),
			).toBeTruthy()
		})
	})

	describe("error handling", () => {
		it("should show error toast when removing an exercise fails", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
			])

			jest.spyOn(WorkoutExerciseRepo, "removeExercise").mockRejectedValueOnce(
				new AppError({
					message: "Ocorreu um erro ao remover o exercício do treino",
					property: "workoutExercise",
					statusCode: 500,
				}),
			)

			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
			)

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.DELETE_EXERCISE_CONFIRM_BUTTON,
					),
				)
			})

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				"Ocorreu um erro ao remover o exercício do treino",
			)
		})

		it("should show error toast when updating exercise sets fails", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([
				workoutDetailMocks.exercisesWithSets[0],
			])

			jest.spyOn(WorkoutExerciseRepo, "updateExerciseSets").mockRejectedValueOnce(
				new AppError({
					message:
						"Ocorreu um erro ao atualizar as séries do exercício do treino",
					property: "workoutExerciseSets",
					statusCode: 500,
				}),
			)

			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EXERCISE_ITEM)

			fireEvent.press(
				screen.getByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.EDIT_EXERCISE_BUTTON({ id: "we-1" }),
				),
			)

			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)

			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SERIES_INPUT),
				"4",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REPS_INPUT),
				"12",
			)
			fireEvent.changeText(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.REST_INPUT),
				"90",
			)

			await waitFor(() => {
				expect(
					screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)
						.props.accessibilityState?.disabled,
				).toBeFalsy()
			})

			await act(async () => {
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON,
					),
				)
			})

			await screen.findByTestId(TOAST_ROOT_TEST_ID)
			expect(screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.children).toBe(
				"Ocorreu um erro ao atualizar as séries do exercício do treino",
			)
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

// As duas telas juntas: a escolha feita na busca chega aos detalhes como no app.
// O botão monta os detalhes de novo, como ao sair do treino e voltar.
function WorkoutDetailWithSearch() {
	const [openCount, setOpenCount] = useState(0)
	return (
		<>
			<WorkoutDetail key={openCount} />
			<SearchExercises />
			<Button
				title="Abrir de novo"
				testID={REOPEN_BUTTON_ID}
				onPress={() => setOpenCount((prev) => prev + 1)}
			/>
		</>
	)
}

async function renderWithSearch() {
	render(<WorkoutDetailWithSearch />)
	await screen.findByTestId(IDS.EXERCISE_LIST)
	await screen.findAllByTestId(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)
}

function press(testID: string) {
	fireEvent.press(screen.getByTestId(testID))
}

async function chooseInSearch(id: string) {
	const { TOGGLE_EXERCISE_BUTTON, ADD_BUTTON } = SEARCH_EXERCISES_SCREEN_TEST_IDS
	fireEvent.press(await screen.findByTestId(TOGGLE_EXERCISE_BUTTON({ id })))
	press(ADD_BUTTON)
	await screen.findByTestId(IDS.ADD_CONFIRM_BUTTON)
}

function fillSets() {
	fireEvent.changeText(screen.getByTestId(IDS.SERIES_INPUT), "3")
	fireEvent.changeText(screen.getByTestId(IDS.REPS_INPUT), "10")
	fireEvent.changeText(screen.getByTestId(IDS.REST_INPUT), "60")
}

async function addExercise() {
	fillSets()
	await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)
	await act(async () => press(IDS.ADD_CONFIRM_BUTTON))
}

async function removeExercise(id: string) {
	press(IDS.DELETE_EXERCISE_BUTTON({ id }))
	await screen.findByTestId(IDS.DELETE_EXERCISE_CONFIRM_BUTTON)
	await act(async () => press(IDS.DELETE_EXERCISE_CONFIRM_BUTTON))
}

async function openEditModal(exercise: { id: string }) {
	await asTestableRepository(WorkoutExerciseRepo).seed([exercise])
	render(<WorkoutDetail />)
	fireEvent.press(
		await screen.findByTestId(IDS.EDIT_EXERCISE_BUTTON({ id: exercise.id })),
	)
	await screen.findByTestId(IDS.SAVE_CONFIRM_BUTTON)
}

async function openAddModal() {
	press(IDS.ADD_EXERCISE_BUTTON)
	await screen.findByTestId(IDS.ADD_CONFIRM_BUTTON)
}

function pressCloseIcon() {
	fireEvent.press(screen.UNSAFE_getByType(IconX))
}

function pressOutsideModal() {
	fireEvent.press(screen.UNSAFE_getAllByType(TouchableWithoutFeedback)[0])
}

function pressAndroidBack() {
	const openModal = screen
		.UNSAFE_getAllByType(Modal)
		.find(({ props }) => props.visible)
	act(() => openModal?.props.onRequestClose())
}

// O botão de cancelar existe tanto ao adicionar quanto ao editar
function queryModal() {
	return screen.queryByTestId(IDS.ADD_CANCEL_BUTTON)
}

function queryError() {
	return screen.queryByTestId(IDS.ADD_ERROR)
}

async function waitForModalToClose() {
	await waitForAbsence(IDS.ADD_CANCEL_BUTTON)
}

// Conta os elementos: imprimir o elemento na falha é lento e esgotaria o waitFor
async function waitForAbsence(testID: string) {
	await waitFor(() => expect(screen.queryAllByTestId(testID).length).toBe(0))
}

// Para conferir que o modal não fechou: espera o tempo que ele levaria
async function waitForCloseAnimation() {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 300))
	})
}

async function waitForPendingPromises() {
	await new Promise((resolve) => setImmediate(resolve))
}

// O segundo toque chega com o modal já fechado, antes de o aparelho tirar o botão
// da tela. Aqui o botão some na hora, então a ação dele é guardada antes
async function pressAgainAfterClosing(testID: string) {
	const { onPress } = screen.UNSAFE_getAllByProps({ testID })[0].props
	await act(async () => press(testID))
	await waitForModalToClose()
	await act(async () => onPress())
}

async function waitForError(message: string) {
	await waitFor(() => expect(queryError()?.props.children).toBe(message))
}

async function waitForExerciseCount(count: number) {
	await waitFor(() =>
		expect(screen.queryAllByTestId(IDS.EXERCISE_ITEM).length).toBe(count),
	)
}

function isDisabled(testID: string) {
	return screen.getByTestId(testID).props.accessibilityState?.disabled
}

async function waitForEnabled(testID: string) {
	await waitFor(() => expect(isDisabled(testID)).toBeFalsy())
}

async function waitForDisabled(testID: string) {
	await waitFor(() => expect(isDisabled(testID)).toBeTruthy())
}

function expectSelectedExercise(name: string) {
	expect(screen.getByTestId(IDS.SELECTED_EXERCISE_INPUT).props.value).toBe(name)
}

function expectSets(sets: { series: string; reps: string; rest: string }) {
	expect({
		series: screen.getByTestId(IDS.SERIES_INPUT).props.value,
		reps: screen.getByTestId(IDS.REPS_INPUT).props.value,
		rest: screen.getByTestId(IDS.REST_INPUT).props.value,
	}).toEqual(sets)
}

function expectEmptySets() {
	return waitFor(() => expectSets({ series: "", reps: "", rest: "" }))
}

async function expectEmptyForm() {
	await expectEmptySets()
	expectSelectedExercise("")
	await waitForDisabled(IDS.ADD_CONFIRM_BUTTON)
	expect(screen.queryAllByTestId(IDS.SELECTED_EXERCISE_ERROR).length).toBe(0)
}

function mockAddFailure() {
	jest.spyOn(WorkoutExerciseRepo, "addExercise").mockRejectedValueOnce(
		new AppError({
			message: "Mensagem do repositório",
			property: "workoutExercise",
			statusCode: 500,
		}),
	)
}

// Segura a gravação até a função devolvida ser chamada
function holdAdd({ shouldFail = false } = {}) {
	const { addExercise: originalAddExercise } = WorkoutExerciseRepo
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	const addExerciseSpy = jest
		.spyOn(WorkoutExerciseRepo, "addExercise")
		.mockImplementationOnce(async (params, sets) => {
			await released
			if (shouldFail) throw new Error("Falha simulada")
			return originalAddExercise(params, sets)
		})
	return { release: () => release(), addExerciseSpy }
}
