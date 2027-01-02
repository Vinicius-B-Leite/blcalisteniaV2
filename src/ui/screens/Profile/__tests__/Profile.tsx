import { PropsWithChildren } from "react"
import { Appearance } from "react-native"
import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { act, asTestableRepository, fireEvent, render, screen, waitFor } from "@/tests"
import { Button, Text } from "@/components/core"
import { defaultExercises } from "@/constants"
import { GUEST_NAME, useAuth } from "@/domains/Auth"
import {
	FileSystemService,
	ImageStorageService,
	KeyValueStorageService,
} from "@/infra/services"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { AuthRepo } from "@/repos/Auth"
import { ExerciseRepo } from "@/repos/Exercise"
import { SearchExercises } from "@/screens/SearchExercises"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "@/screens/SearchExercises/constants"
import { dark, light, ThemeMode, ThemeType } from "@/themes"
import { PROFILE_SCREEN_TEST_IDS } from "../constants"
import { Profile } from "../Profile"

const IDS = PROFILE_SCREEN_TEST_IDS
const SIGNED_OUT_ID = "signed-out"
const SIGN_IN_ID = "sign-in"
const USER_NAME = "Matheus Nascimento"

const mockPush = jest.fn()

describe("Profile Screen (Integration)", () => {
	beforeEach(async () => {
		await asTestableRepository(ExerciseRepo).clear()
		await asTestableRepository(KeyValueStorageService).clear()
		mockDeviceTheme("dark")
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({ push: mockPush } as unknown as Router)
		// Para a busca de exercícios, que sem um treino não termina de carregar
		jest.mocked(useLocalSearchParams).mockReturnValue({ workoutId: "1" })
	})

	it("should show the whole name of the user", async () => {
		await renderProfile()

		expect(screen.getByTestId(IDS.NAME)).toHaveTextContent(USER_NAME)
	})

	it("should show the guest name when the user has not informed one", async () => {
		await renderProfile(GUEST_NAME)

		expect(screen.getByTestId(IDS.NAME)).toHaveTextContent("Visitante")
	})

	it("should open the edit screen", async () => {
		await renderProfile()

		fireEvent.press(screen.getByTestId(IDS.EDIT_BUTTON))

		expect(mockPush).toHaveBeenCalledWith("/(application)/editProfile")
	})

	describe("dark mode", () => {
		it.each([light, dark])(
			"should follow the $mode theme of the phone on the first open",
			async (deviceTheme) => {
				mockDeviceTheme(deviceTheme.mode)

				await renderProfile()

				expectTheme(deviceTheme)
			},
		)

		it("should keep the first theme when the phone changes its own later", async () => {
			mockDeviceTheme("light")
			await renderProfile()

			mockDeviceTheme("dark")
			await reopenProfile()

			expectTheme(light)
		})

		it("should change the theme at once and keep it on the next opens, both ways", async () => {
			await renderProfile()

			fireEvent.press(screen.getByTestId(IDS.DARK_MODE_SWITCH))
			expectTheme(light)
			await reopenProfile()
			expectTheme(light)

			mockDeviceTheme("light")
			fireEvent.press(screen.getByTestId(IDS.DARK_MODE_SWITCH))
			expectTheme(dark)
			await reopenProfile()
			expectTheme(dark)
		})
	})

	describe("logout", () => {
		it("should warn about what is lost before leaving", async () => {
			await renderProfile()
			expect(countOf(IDS.LOGOUT_MODAL)).toBe(0)

			await openLogoutModal()

			expect(screen.getByTestId(IDS.LOGOUT_MESSAGE)).toHaveTextContent(
				"Seus treinos, exercícios criados e histórico serão apagados e não poderão ser recuperados.",
			)
			expect(countOf(IDS.LOGOUT_ERROR)).toBe(0)
		})

		it.each([
			["the cancel button", () => screen.getByTestId(IDS.LOGOUT_CANCEL_BUTTON)],
			["the close icon", () => screen.getByLabelText("Fechar")],
		])("should keep the account when giving up by %s", async (_, getButton) => {
			const logout = jest.spyOn(AuthRepo, "logout")
			await renderProfile()
			await openLogoutModal()

			fireEvent.press(getButton())

			await expectGone(IDS.LOGOUT_MODAL)
			expect(logout).not.toHaveBeenCalled()
			expect(screen.getByTestId(IDS.NAME)).toHaveTextContent(USER_NAME)
		})

		it("should leave the account and delete the copies of the photos", async () => {
			const photo = await ImageStorageService.saveImageToAppDirectory(
				"memory://gallery/photo.jpg",
				"workout",
			)
			await renderProfile()
			await openLogoutModal()

			await confirmLogout()

			await screen.findByTestId(SIGNED_OUT_ID)
			expect((await FileSystemService.getInfoAsync(photo.uri)).exists).toBe(false)
		})

		it("should bring the default exercises back for whoever signs in next", async () => {
			await renderProfile(USER_NAME, <SearchExercises />)
			await expectGone(SEARCH_EXERCISES_SCREEN_TEST_IDS.LOADING_STATE)
			expect(countOf(SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM)).toBe(0)
			await openLogoutModal()
			await confirmLogout()

			fireEvent.press(await screen.findByTestId(SIGN_IN_ID))

			const items = await screen.findAllByTestId(
				SEARCH_EXERCISES_SCREEN_TEST_IDS.EXERCISE_ITEM,
			)
			expect(items).toHaveLength(defaultExercises.length)
			expect(screen.getByTestId(IDS.NAME)).toHaveTextContent(GUEST_NAME)
		})

		it("should stay locked in the modal while leaving", async () => {
			let finishLogout!: () => void
			jest.spyOn(AuthRepo, "logout").mockReturnValueOnce(
				new Promise((resolve) => (finishLogout = resolve)),
			)
			await renderProfile()
			await openLogoutModal()

			await confirmLogout()

			await waitFor(() => expectDisabled(IDS.LOGOUT_CONFIRM_BUTTON))
			expectDisabled(IDS.LOGOUT_CANCEL_BUTTON)
			fireEvent.press(screen.getByLabelText("Fechar"))
			// Mais que os 250 ms da animação de fechar
			await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
			expect(screen.getByTestId(IDS.LOGOUT_MODAL)).toBeTruthy()

			await act(async () => finishLogout())
			expect(await screen.findByTestId(SIGNED_OUT_ID)).toBeTruthy()
		})

		it("should keep the account and the photos when deleting the data fails, and allow another try", async () => {
			jest.spyOn(AuthRepo, "logout").mockRejectedValueOnce(new Error("failed"))
			const deleteAllImages = jest.spyOn(ImageStorageService, "deleteAllImages")
			await renderProfile()
			await openLogoutModal()

			await confirmLogout()

			expect(await screen.findByTestId(IDS.LOGOUT_ERROR)).toHaveTextContent(
				"Erro ao sair. Tente de novo.",
			)
			expect(screen.getByTestId(IDS.NAME)).toHaveTextContent(USER_NAME)
			expect(deleteAllImages).not.toHaveBeenCalled()

			await confirmLogout()
			expect(await screen.findByTestId(SIGNED_OUT_ID)).toBeTruthy()
		})

		it("should open without the error of the previous try", async () => {
			jest.spyOn(AuthRepo, "logout").mockRejectedValueOnce(new Error("failed"))
			await renderProfile()
			await openLogoutModal()
			await confirmLogout()
			await screen.findByTestId(IDS.LOGOUT_ERROR)

			fireEvent.press(screen.getByTestId(IDS.LOGOUT_CANCEL_BUTTON))
			await expectGone(IDS.LOGOUT_MODAL)
			await openLogoutModal()

			expect(countOf(IDS.LOGOUT_ERROR)).toBe(0)
		})

		it("should leave even when the photos cannot be deleted", async () => {
			jest.spyOn(ImageStorageService, "deleteAllImages").mockRejectedValueOnce(
				new Error("failed"),
			)
			await renderProfile()
			await openLogoutModal()

			await confirmLogout()

			expect(await screen.findByTestId(SIGNED_OUT_ID)).toBeTruthy()
		})

		it("should leave even when the default exercises cannot be created", async () => {
			jest.spyOn(ExerciseRepo, "getAllExercises").mockRejectedValueOnce(
				new Error("failed"),
			)
			await renderProfile()
			await openLogoutModal()

			await confirmLogout()

			expect(await screen.findByTestId(SIGNED_OUT_ID)).toBeTruthy()
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

// Como o layout raiz do app: sem usuário, as telas saem e sobra a entrada
function SignedInOnly({ children }: PropsWithChildren) {
	const { auth, isLoadingAuth, loginAsGuest } = useAuth()
	if (isLoadingAuth) return null
	if (auth) return children

	return (
		<>
			<Text variant="body-large-bold" testID={SIGNED_OUT_ID}>
				signed out
			</Text>
			<Button.Root onPress={loginAsGuest} testID={SIGN_IN_ID}>
				<Button.Content>sign in</Button.Content>
			</Button.Root>
		</>
	)
}

async function renderProfile(name = USER_NAME, otherScreen?: React.ReactElement) {
	await AuthRepo.signInAnonymous({ name })
	render(
		<SignedInOnly>
			<Profile />
			{otherScreen}
		</SignedInOnly>,
	)
	await screen.findByTestId(IDS.NAME)
}

// Como fechar e abrir o app: só o que foi salvo continua
async function reopenProfile() {
	screen.unmount()
	await renderProfile()
}

function mockDeviceTheme(mode: ThemeMode) {
	jest.spyOn(Appearance, "getColorScheme").mockReturnValue(mode)
}

async function openLogoutModal() {
	fireEvent.press(screen.getByTestId(IDS.LOGOUT_BUTTON))
	await screen.findByTestId(IDS.LOGOUT_MODAL)
}

async function confirmLogout() {
	await act(async () => {
		fireEvent.press(screen.getByTestId(IDS.LOGOUT_CONFIRM_BUTTON))
	})
}

// Pela quantidade: ao falhar com o elemento, o Jest descreve a árvore inteira e trava a espera
function countOf(testID: string) {
	return screen.queryAllByTestId(testID).length
}

async function expectGone(testID: string) {
	await waitFor(() => expect(countOf(testID)).toBe(0))
}

// A chave e a cor do nome, que vem do tema em uso
function expectTheme({ mode, content }: ThemeType) {
	expect(
		screen.getByTestId(IDS.DARK_MODE_SWITCH).props.accessibilityState,
	).toMatchObject({ checked: mode === "dark", disabled: false })
	expect(screen.getByTestId(IDS.NAME)).toHaveStyle({ color: content["text-default"] })
}

function expectDisabled(testID: string) {
	expect(screen.getByTestId(testID).props.accessibilityState?.disabled).toBe(true)
}
