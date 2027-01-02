import { act, asTestableRepository, fireEvent, render, screen, waitFor } from "@/tests"
import { WorkoutDetail } from "../WorkoutDetail"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../constants"
import { AuthRepo } from "@/repos/Auth"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { ExerciseRepo } from "@/repos/Exercise"
import { SearchExercises } from "@/screens/SearchExercises"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "@/screens/SearchExercises/constants"
import { WorkoutList } from "@/screens/WorkoutList"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "@/screens/WorkoutList/constants"
import { IconX } from "@/components/core/Icon/components/IconX"
import { workoutDetailMocks } from "../__mocks__/workoutDetailMocks"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { useAddWorkoutExerciseContext } from "@/providers/addWorkoutExercise"
import React, { useEffect, useState } from "react"
import { AccessibilityInfo, Button, Modal, TouchableWithoutFeedback } from "react-native"
import { AuthModel } from "@/domains/Auth"
import { ExerciseModel } from "@/domains/Exercise"
import { AppError } from "@/errors"
import { TOAST_ROOT_TEST_ID, TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"

const IDS = WORKOUT_DETAIL_SCREEN_TEST_IDS
const DEFAULT_EXERCISE_IMAGE = require("@/assets/imgs/exercise-card-bg.webp")
const REOPEN_BUTTON_ID = "reopen-workout-detail"
const [pushUp, benchPress] = workoutDetailMocks.catalog
const [pushUpInWorkout] = workoutDetailMocks.exercisesWithSets

let user: AuthModel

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
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			back: mockBack,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({
			workoutId: workoutDetailMocks.workout.id,
		})
		user = await AuthRepo.signInAnonymous({ name: "Test User" })
		await asTestableRepository(WorkoutRepo).seed([
			{ ...workoutDetailMocks.workout, userId: user.id },
		])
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

	it("should show the workout type and the muscles in Portuguese", async () => {
		const exercise = workoutDetailMocks.exerciseWithManyMuscles
		await asTestableRepository(WorkoutExerciseRepo).seed([exercise])

		render(<WorkoutDetail />)

		const muscles = await screen.findByTestId(
			IDS.EXERCISE_MUSCLES({ id: exercise.id }),
		)
		expect(muscles).toHaveTextContent("Peitoral - Tríceps - Ombros")
		expect(screen.getAllByTestId(IDS.BANNER_TAG)[0]).toHaveTextContent("Força")
	})

	it("should show the days in week order and a named edit button", async () => {
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutRepo).seed([
			{ ...workoutDetailMocks.workoutEveryDay, userId: user.id },
		])

		render(<WorkoutDetail />)

		const [, ...days] = await screen.findAllByTestId(IDS.BANNER_TAG)
		const weekOrder = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
		expect(days.length).toBe(weekOrder.length)
		weekOrder.forEach((day, index) => expect(days[index]).toHaveTextContent(day))
		expect(screen.getByRole("button", { name: "Editar treino" })).toBeTruthy()
	})

	describe("exercise image", () => {
		const exercise = workoutDetailMocks.exerciseWithImage
		const getImage = () => screen.getByTestId(IDS.EXERCISE_IMAGE({ id: exercise.id }))

		it("should show the default image when the exercise has none", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([pushUpInWorkout])

			render(<WorkoutDetail />)

			await screen.findByTestId(IDS.EXERCISE_ITEM)
			expect(getImage().props.source).toEqual(DEFAULT_EXERCISE_IMAGE)
		})

		it("should show the exercise image, and the default one after a load error", async () => {
			await asTestableRepository(WorkoutExerciseRepo).seed([exercise])

			render(<WorkoutDetail />)

			await screen.findByTestId(IDS.EXERCISE_ITEM)
			expect(getImage().props.source).toEqual({ uri: exercise.bannerUrl })

			fireEvent(getImage(), "error")
			expect(getImage().props.source).toEqual(DEFAULT_EXERCISE_IMAGE)
		})

		it("should not keep the load error when the same card receives another image", async () => {
			const { exerciseWithOtherImage } = workoutDetailMocks
			await asTestableRepository(WorkoutExerciseRepo).seed([exercise])
			render(<WorkoutDetail />)
			await screen.findByTestId(IDS.EXERCISE_ITEM)
			fireEvent(getImage(), "error")

			await asTestableRepository(WorkoutExerciseRepo).clear()
			await asTestableRepository(WorkoutExerciseRepo).seed([exerciseWithOtherImage])
			await act(async () => {
				await queryClient.invalidateQueries()
			})

			await waitFor(() => {
				expect(getImage().props.source).toEqual({
					uri: exerciseWithOtherImage.bannerUrl,
				})
			})
		})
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

		it("should close the modal and then navigate to search exercises when search button is pressed", async () => {
			render(<WorkoutDetail />)
			await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)

			fireEvent.press(
				screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.ADD_EXERCISE_BUTTON),
			)

			await screen.findByTestId(
				WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
			)
			const pressSearchButton = () =>
				fireEvent.press(
					screen.getByTestId(
						WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
					),
				)
			pressSearchButton()
			// O modal ainda está descendo: outro toque não pode abrir a busca duas vezes
			pressSearchButton()

			// A busca só entra depois que o modal desce
			expect(mockPush).not.toHaveBeenCalled()
			await waitFor(() => expect(mockPush).toHaveBeenCalled())
			expect(mockPush).toHaveBeenCalledTimes(1)
			expect(mockPush).toHaveBeenCalledWith({
				pathname: "/(application)/workout/[workoutId]/searchExercises",
				params: { workoutId: workoutDetailMocks.workout.id },
			})
			expect(
				screen.queryByTestId(
					WORKOUT_DETAIL_SCREEN_TEST_IDS.SEARCH_EXERCISES_BUTTON,
				),
			).toBeNull()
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

		// Como no app, a lista de treinos continua montada enquanto a pessoa usa os detalhes
		it("should update the count of the workout list after adding and after removing", async () => {
			render(
				<>
					<WorkoutDetailWithSearch />
					<WorkoutList />
				</>,
			)
			await waitForExerciseCountLabel("Nenhum exercício")

			await chooseInSearch(pushUp.id)
			await addExercise()
			await waitForExerciseCountLabel("1 exercício")
			await waitForModalToClose()

			const [added] = await WorkoutExerciseRepo.getExercisesWithSetsByWorkout(
				workoutDetailMocks.workout.id,
			)
			await removeExercise(added.workoutExerciseId)
			await waitForExerciseCountLabel("Nenhum exercício")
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
				expectSets({ series: "3", reps: "10", rest: "01:00" })
				expect(screen.getAllByTestId(IDS.EXERCISE_ITEM).length).toBe(1)
			})

			it("should show the generic error in the modal, without a toast, and allow trying again", async () => {
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				mockAddFailure()

				await addExercise()

				await waitForError("Erro ao adicionar. Tente de novo.")
				expect(screen.queryByTestId(TOAST_ROOT_TEST_ID)).toBeFalsy()
				expectSets({ series: "3", reps: "10", rest: "01:00" })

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

	describe("rest", () => {
		const [, benchPressInWorkout] = workoutDetailMocks.exercisesWithSets
		const LIMIT_MESSAGE = "Máximo de 10:00"

		describe("typing", () => {
			beforeEach(async () => {
				render(<WorkoutDetail />)
				await screen.findByTestId(IDS.EMPTY_STATE)
				await openAddModal()
			})

			it.each([
				{ typed: "2", steps: ["00:02"], left: "00:02" },
				{ typed: "90", steps: ["00:09", "00:90"], left: "01:30" },
				{ typed: "120", steps: ["00:01", "00:12", "01:20"], left: "01:20" },
				{ typed: "130", steps: ["00:01", "00:13", "01:30"], left: "01:30" },
				{ typed: "600", steps: ["00:06", "00:60", "06:00"], left: "06:00" },
				{ typed: "0", steps: ["00:00"], left: "00:00" },
			])(
				"should form the value of $typed at each number and only convert it to $left when leaving the field",
				async ({ typed, steps, left }) => {
					expect(await typeRest(typed)).toEqual(steps)

					await leaveRest()

					expect(getRest().props.value).toBe(left)
				},
			)

			it("should ignore the numbers typed after the fourth", async () => {
				expect((await typeRest("12345")).slice(-2)).toEqual(["12:34", "12:34"])
			})

			it("should erase number by number until the field is empty", async () => {
				await typeRest("130")

				expect(await eraseRest(3)).toEqual(["00:13", "00:01", ""])
			})

			it("should be empty again when the zero is erased", async () => {
				await typeRest("0")

				expect(await eraseRest(1)).toEqual([""])
			})

			it.each(["00:", "00"])(
				"should be empty again when the rest is erased at once, leaving %s",
				async (left) => {
					await typeRest("5")

					expect(await changeRest(left)).toBe("")
				},
			)

			it("should not complain about the empty field when leaving it untouched", async () => {
				await leaveRest()

				expect(getRest().props.value).toBe("")
				expect(screen.queryByTestId(IDS.REST_ERROR)).toBeFalsy()
			})
		})

		describe("adding", () => {
			beforeEach(async () => {
				await asTestableRepository(ExerciseRepo).seed(workoutDetailMocks.catalog)
				await renderWithSearch()
				await chooseInSearch(pushUp.id)
				fillSeriesAndReps()
			})

			it.each([
				{ typed: "130", rest: 90 },
				{ typed: "90", rest: 90 }, // ainda "00:90": a pessoa não saiu do campo
				{ typed: "0", rest: 0 },
				{ typed: "1000", rest: 600 },
			])("should save $typed as $rest seconds in every set", async ({ typed, rest }) => {
				await typeRest(typed)
				await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)

				await act(async () => press(IDS.ADD_CONFIRM_BUTTON))
				await waitForModalToClose()

				expect(await getSavedRests()).toEqual([rest, rest, rest])
			})

			it("should require the rest after all its numbers are erased", async () => {
				await typeRest("90")
				await waitForEnabled(IDS.ADD_CONFIRM_BUTTON)

				await eraseRest(2)

				await waitForRestError("Campo obrigatório")
				expect(isDisabled(IDS.ADD_CONFIRM_BUTTON)).toBe(true)
			})

			it("should not accept more than 10 minutes and announce the limit", async () => {
				const announce = jest.spyOn(
					AccessibilityInfo,
					"announceForAccessibility",
				)

				await typeRest("1001")

				await waitForRestError(LIMIT_MESSAGE)
				expect(isDisabled(IDS.ADD_CONFIRM_BUTTON)).toBe(true)
				expect(announce).toHaveBeenCalledWith(LIMIT_MESSAGE)
			})

			it("should show the limit while typing and keep it after the conversion", async () => {
				expect((await typeRest("0999")).at(-1)).toBe("09:99")
				await waitForRestError(LIMIT_MESSAGE)

				await leaveRest()

				expect(getRest().props.value).toBe("10:39")
				await waitForRestError(LIMIT_MESSAGE)
				expect(isDisabled(IDS.ADD_CONFIRM_BUTTON)).toBe(true)
			})
		})

		describe("editing", () => {
			it("should show the saved rest in minutes and seconds", async () => {
				await openEditModal(benchPressInWorkout)

				await waitFor(() => expect(getRest().props.value).toBe("01:30"))
			})

			it("should round down an old rest with a fraction of a second", async () => {
				await openEditModal(workoutDetailMocks.exerciseWithDecimalRest)

				await waitFor(() => expect(getRest().props.value).toBe("01:30"))
				await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)
			})

			it("should keep the saved rest when only the reps change", async () => {
				await openEditModal(benchPressInWorkout)
				await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)
				fireEvent.changeText(screen.getByTestId(IDS.REPS_INPUT), "12")

				await act(async () => press(IDS.SAVE_CONFIRM_BUTTON))
				await waitForModalToClose()

				expect(await getSavedRests()).toEqual([90])
			})

			it("should tell why an old rest above the limit does not let the exercise be saved, until it is corrected", async () => {
				await openEditModal(workoutDetailMocks.exerciseWithOldRest)

				await waitForRestError(LIMIT_MESSAGE)
				expect(getRest().props.value).toBe("12:00")
				expect(isDisabled(IDS.SAVE_CONFIRM_BUTTON)).toBe(true)

				expect(await eraseRest(1)).toEqual(["01:20"])

				await waitForEnabled(IDS.SAVE_CONFIRM_BUTTON)
				expect(screen.queryByTestId(IDS.REST_ERROR)).toBeFalsy()
			})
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
			await waitFor(() => expectSets({ series: "1", reps: "5", rest: "00:30" }))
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
				).toBe("01:00")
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

		// Um número quebrado geraria menos séries do que o pedido, ou nenhuma
		it.each(["0", "0.5", "2.5"])(
			"should keep save button disabled when series is %s",
			async (series) => {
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
					series,
				)

				await waitFor(() => {
					expect(
						screen.getByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.SAVE_CONFIRM_BUTTON)
							.props.accessibilityState?.disabled,
					).toBeTruthy()
				})
			},
		)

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

function fillSeriesAndReps() {
	fireEvent.changeText(screen.getByTestId(IDS.SERIES_INPUT), "3")
	fireEvent.changeText(screen.getByTestId(IDS.REPS_INPUT), "10")
}

function fillSets() {
	fillSeriesAndReps()
	fireEvent.changeText(getRest(), "60")
	fireEvent(getRest(), "blur")
}

function getRest() {
	return screen.getByTestId(IDS.REST_INPUT)
}

// Número a número, a partir do valor que está no campo, como no aparelho.
// Devolve o que apareceu a cada número
async function typeRest(numbers: string) {
	const steps: string[] = []
	for (const number of numbers) {
		steps.push(await changeRest(getRest().props.value + number))
	}
	return steps
}

async function eraseRest(count: number) {
	const steps: string[] = []
	for (let i = 0; i < count; i++) {
		steps.push(await changeRest(getRest().props.value.slice(0, -1)))
	}
	return steps
}

async function changeRest(text: string): Promise<string> {
	await act(async () => fireEvent.changeText(getRest(), text))
	return getRest().props.value
}

async function leaveRest() {
	await act(async () => fireEvent(getRest(), "blur"))
}

async function getSavedRests() {
	const exercises = await WorkoutExerciseRepo.getExercisesWithSetsByWorkout(
		workoutDetailMocks.workout.id,
	)
	return exercises.flatMap(({ sets }) => sets.map(({ rest }) => rest))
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
	fireEvent.press(screen.getByRole("button", { name: "Fechar" }))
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

async function waitForRestError(message: string) {
	await waitFor(() =>
		expect(screen.queryByTestId(IDS.REST_ERROR)?.props.children).toBe(message),
	)
}

async function waitForExerciseCount(count: number) {
	await waitFor(() =>
		expect(screen.queryAllByTestId(IDS.EXERCISE_ITEM).length).toBe(count),
	)
}

async function waitForExerciseCountLabel(label: string) {
	const { EXERCISE_COUNT } = WORKOUT_LIST_SCREEN_TEST_IDS
	const testID = EXERCISE_COUNT(workoutDetailMocks.workout)
	await waitFor(() =>
		expect(screen.queryByTestId(testID)?.props.children).toBe(label),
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
