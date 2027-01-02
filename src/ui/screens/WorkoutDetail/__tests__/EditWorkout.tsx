import {
	act,
	asTestableRepository,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@/tests"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { ChooseImage } from "@/screens/ChooseImage"
import { WorkoutList } from "@/screens/WorkoutList"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "@/screens/WorkoutList/constants"
import { IconEdit } from "@/components/core/Icon/components/IconEdit"
import { IconX } from "@/components/core/Icon/components/IconX"
import { TOAST_MESSAGE_TEST_ID } from "@/components/core/Toast"
import { WorkoutModel } from "@/domains/Workout"
import { AppError } from "@/errors"
import { FileSystemService, ImageStorageService } from "@/infra/services"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { AuthRepo } from "@/repos/Auth"
import { WorkoutRepo } from "@/repos/Workout"
import { WorkoutExerciseRepo } from "@/repos/WorkoutExercise"
import { WORKOUT_BANNER_PATHS } from "@/utils"
import { WorkoutDetail } from "../WorkoutDetail"
import { WORKOUT_DETAIL_SCREEN_TEST_IDS } from "../constants"
import { workoutDetailMocks } from "../__mocks__/workoutDetailMocks"

const { workout } = workoutDetailMocks
const NAME_PLACEHOLDER = "Treino X"
const DESCRIPTION_PLACEHOLDER = "Treino de costas"

const mockPush = jest.fn()
const mockBack = jest.fn()

describe("Edit Workout (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(WorkoutRepo).clear()
		await asTestableRepository(WorkoutExerciseRepo).clear()
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({
			push: mockPush,
			back: mockBack,
		} as unknown as Router)
		jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId: workout.id })
	})

	describe("form", () => {
		beforeEach(async () => {
			await seedWorkout({})
		})

		it("should open filled with the saved workout, ready to confirm", async () => {
			render(<WorkoutDetail />)

			await openEditModal()

			expectFields({ name: workout.title, description: workout.description })
			await waitFor(() => expect(screen.getByText("Confirmar")).toBeEnabled())
		})

		it("should save every field, and show them in the details and in the list", async () => {
			render(
				<>
					<WorkoutDetail />
					<WorkoutList />
				</>,
			)
			await openEditModal()

			changeName("Treino novo")
			fireEvent.changeText(
				screen.getByPlaceholderText(DESCRIPTION_PLACEHOLDER),
				"Descrição nova",
			)
			fireEvent.press(getInModal("Mobilidade"))
			await confirm()

			await waitFor(() =>
				expect(screen.queryAllByText("Descrição nova").length).toBe(1),
			)
			const card = within(
				screen.getByTestId(WORKOUT_LIST_SCREEN_TEST_IDS.WORKOUT_ITEM),
			)
			await waitFor(() => expect(card.queryAllByText("Treino novo").length).toBe(1))
			expect(card.queryAllByText("Mobilidade").length).toBe(1)
			// Nos detalhes e na lista
			expect(screen.queryAllByText("Treino novo").length).toBe(2)
			expect(await getSavedWorkout()).toMatchObject({
				title: "Treino novo",
				description: "Descrição nova",
				category: "mobility",
				weekDaysFrequency: workout.weekDaysFrequency,
			})
		})

		it("should save the days in the order of the week, whatever the order of the presses", async () => {
			render(<WorkoutDetail />)
			await openEditModal()

			// Segunda e quarta já marcadas: tira a segunda e marca sábado, domingo e segunda
			fireEvent.press(screen.getAllByText("S")[0])
			fireEvent.press(screen.getAllByText("S")[2])
			fireEvent.press(screen.getByText("D"))
			fireEvent.press(screen.getAllByText("S")[0])
			await confirm()

			await waitFor(async () =>
				expect((await getSavedWorkout())?.weekDaysFrequency).toEqual([0, 1, 3, 6]),
			)
		})

		it("should open with the new values after an edit", async () => {
			render(<WorkoutDetail />)
			await openEditModal()
			changeName("Treino novo")
			await confirm()
			await waitFor(() =>
				expect(screen.queryAllByText("Treino novo").length).toBe(1),
			)

			await openEditModal()

			expectFields({ name: "Treino novo", description: workout.description })
		})

		it("should show the new values when it is opened before the edit is saved", async () => {
			const release = holdUpdate()
			render(<WorkoutDetail />)
			await openEditModal()
			changeName("Treino novo")
			await confirm()

			await openEditModal()
			await release()

			await waitFor(() =>
				expectFields({ name: "Treino novo", description: workout.description }),
			)
		})

		it.each([
			["canceling", () => fireEvent.press(screen.getByText("Cancelar"))],
			["pressing the X", () => fireEvent.press(screen.UNSAFE_getByType(IconX))],
			["going to change the image", () => fireEvent.press(getInModal("Editar imagem"))],
		])("should drop what was typed after %s", async (_name, closeModal) => {
			render(<WorkoutDetail />)
			await openEditModal()
			changeName("")
			await waitFor(() => expect(screen.getByText("Confirmar")).toBeDisabled())

			closeModal()
			await waitForModalToClose()
			await openEditModal()

			expectFields({ name: workout.title, description: workout.description })
			await waitFor(() => expect(screen.getByText("Confirmar")).toBeEnabled())
			expect((await getSavedWorkout())?.title).toBe(workout.title)
		})

		it("should warn when the edit is not saved, and open again with the saved values", async () => {
			jest.spyOn(WorkoutRepo, "updateWorkout").mockRejectedValueOnce(
				new AppError({
					message: "Ocorreu um erro ao atualizar o treino",
					property: "workout",
					statusCode: 500,
				}),
			)
			render(<WorkoutDetail />)
			await openEditModal()
			changeName("Treino novo")
			await confirm()

			const toast = await screen.findByTestId(TOAST_MESSAGE_TEST_ID)
			expect(toast.props.children).toBe("Ocorreu um erro ao atualizar o treino")
			await openEditModal()
			expectFields({ name: workout.title, description: workout.description })
		})
	})

	describe("image", () => {
		it("should keep the photo when only the name changes", async () => {
			const photo = await seedWorkoutWithPhoto()
			render(<WorkoutDetail />)
			await openEditModal()

			changeName("Treino novo")
			await confirm()

			await waitFor(async () =>
				expect(await getSavedWorkout()).toMatchObject({
					title: "Treino novo",
					imageUrl: photo,
				}),
			)
			await waitFor(() =>
				expect(screen.queryAllByText("Treino novo").length).toBe(1),
			)
			expect(await hasFile(photo)).toBe(true)
		})

		it("should save the new photo and remove the file of the old one", async () => {
			const oldPhoto = await seedWorkoutWithPhoto()
			await renderChooseImage()

			await act(async () => fireEvent.press(screen.getByText("Adicionar imagem")))
			await confirmImage()

			const newPhoto = (await getSavedWorkout())?.imageUrl ?? ""
			expect(newPhoto).not.toBe(oldPhoto)
			expect(ImageStorageService.isAppDirectoryImage(newPhoto)).toBe(true)
			expect(await hasFile(newPhoto)).toBe(true)
			expect(await hasFile(oldPhoto)).toBe(false)
		})

		it("should keep the photo when it is confirmed without choosing another", async () => {
			const photo = await seedWorkoutWithPhoto()
			await renderChooseImage()

			await confirmImage()

			expect((await getSavedWorkout())?.imageUrl).toBe(photo)
			expect(await hasFile(photo)).toBe(true)
		})

		it("should save the first photo of a workout that had an image of the app", async () => {
			await seedWorkout({ imageUrl: WORKOUT_BANNER_PATHS[1] })
			await renderChooseImage()

			await act(async () => fireEvent.press(screen.getByText("Adicionar imagem")))
			await confirmImage()

			expect(await hasFile((await getSavedWorkout())?.imageUrl ?? "")).toBe(true)
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

async function seedWorkout(changes: Partial<WorkoutModel>) {
	const user = await AuthRepo.signInAnonymous({ name: "Test User" })
	await asTestableRepository(WorkoutRepo).seed([
		{ ...workout, userId: user.id, ...changes },
	])
}

// A foto é a da galeria, já copiada para a pasta do app
async function seedWorkoutWithPhoto() {
	const { uri } = await ImageStorageService.saveImageToAppDirectory(
		"memory://gallery/old-photo.png",
		workout.id,
	)
	await seedWorkout({ imageUrl: uri })
	return uri
}

async function renderChooseImage() {
	render(<ChooseImage />)
	await screen.findByText(workout.title)
}

async function confirmImage() {
	await act(async () => fireEvent.press(screen.getByText("Confirmar")))
	await waitFor(() => expect(mockBack).toHaveBeenCalledTimes(1))
}

// Sem exercícios no treino, o único lápis é o do banner
async function openEditModal() {
	await screen.findByTestId(WORKOUT_DETAIL_SCREEN_TEST_IDS.EMPTY_STATE)
	fireEvent.press(screen.UNSAFE_getByType(IconEdit))
	await screen.findByPlaceholderText(NAME_PLACEHOLDER)
}

// O modal é o último a aparecer na tela
function getInModal(text: string) {
	const elements = screen.getAllByText(text)
	return elements[elements.length - 1]
}

function changeName(name: string) {
	fireEvent.changeText(screen.getByPlaceholderText(NAME_PLACEHOLDER), name)
}

async function confirm() {
	await waitFor(() => expect(screen.getByText("Confirmar")).toBeEnabled())
	fireEvent.press(screen.getByText("Confirmar"))
	await waitForModalToClose()
}

async function waitForModalToClose() {
	await waitFor(() =>
		expect(screen.queryAllByPlaceholderText(NAME_PLACEHOLDER).length).toBe(0),
	)
}

function expectFields({ name, description }: { name: string; description: string }) {
	expect({
		name: screen.getByPlaceholderText(NAME_PLACEHOLDER).props.value,
		description: screen.getByPlaceholderText(DESCRIPTION_PLACEHOLDER).props.value,
	}).toEqual({ name, description })
}

// Segura a gravação até a função devolvida ser chamada
function holdUpdate() {
	const { updateWorkout } = WorkoutRepo
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	jest.spyOn(WorkoutRepo, "updateWorkout").mockImplementationOnce(async (params) => {
		await released
		return updateWorkout(params)
	})
	return () => act(async () => release())
}

function getSavedWorkout() {
	return WorkoutRepo.getWorkoutById(workout.id)
}

async function hasFile(uri: string) {
	return (await FileSystemService.getInfoAsync(uri)).exists
}
