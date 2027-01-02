import { Router, useRouter } from "expo-router"
import { act, fireEvent, render, screen, waitFor } from "@/tests"
import { GUEST_NAME, useAuth } from "@/domains/Auth"
import { queryClient } from "@/infra/services/queryCache/implementations/reactQuery/ReactQueryProvider"
import { AuthRepo } from "@/repos/Auth"
import { HomeScreen } from "@/screens/Home"
import { HOME_SCREEN_TEST_IDS } from "@/screens/Home/constants"
import { Profile } from "@/screens/Profile"
import { PROFILE_SCREEN_TEST_IDS } from "@/screens/Profile/constants"
import { EDIT_PROFILE_SCREEN_TEST_IDS } from "../constants"
import { EditProfile } from "../EditProfile"

// O mock global não tem o foco da tela, que a Home usa
jest.mock("expo-router", () => ({
	useRouter: jest.fn(),
	useLocalSearchParams: jest.fn().mockReturnValue({}),
	useFocusEffect: jest.fn(),
}))

const IDS = EDIT_PROFILE_SCREEN_TEST_IDS
const USER_NAME = "Matheus Nascimento"
const NEW_NAME = "Joana D'Ávila"

const mockBack = jest.fn()

describe("Edit Profile Screen (Integration)", () => {
	beforeEach(async () => {
		await AuthRepo.logout()
		queryClient.clear()
		jest.clearAllMocks()
		jest.mocked(useRouter).mockReturnValue({ back: mockBack } as unknown as Router)
	})

	it("should open with the current name and nothing to save", async () => {
		await renderEditProfile()

		expect(getNameInput().props.value).toBe(USER_NAME)
		expectSaveDisabled(true)
	})

	it("should open empty when the user has not informed a name", async () => {
		await renderEditProfile(GUEST_NAME)

		expect(getNameInput().props.value).toBe("")
		expectSaveDisabled(true)
	})

	it("should only allow saving a different name", async () => {
		await renderEditProfile()

		typeName(NEW_NAME)
		expectSaveDisabled(false)

		typeName("")
		expectSaveDisabled(true)

		typeName("   ")
		expectSaveDisabled(true)

		typeName(` ${USER_NAME} `)
		expectSaveDisabled(true)
	})

	describe("accepted characters", () => {
		it.each([
			["accents and hyphen", "Ana-Cláudia Conceição", "Ana-Cláudia Conceição"],
			["straight apostrophe", "Joana D'Ávila", "Joana D'Ávila"],
			["curly apostrophe", "Joana D’Ávila", "Joana D’Ávila"],
			["accent apart from the letter", "Joa\u0303o", "Joa\u0303o"],
			["numbers", "Ana123", "Ana"],
			["symbols", "Ana@#_.!", "Ana"],
			["emoji", "Ana😀", "Ana"],
			// Estes deixam para trás caracteres invisíveis
			["emoji with an invisible part", "❤️1️⃣", ""],
		])("should treat %s", async (_, typed, expected) => {
			await renderEditProfile(GUEST_NAME)

			typeName(typed)

			expect(getNameInput().props.value).toBe(expected)
			expectSaveDisabled(expected === "")
		})

		it("should stop at 50 letters, even when pasting", async () => {
			await renderEditProfile()

			typeName("a".repeat(80))

			expect(getNameInput().props.value).toBe("a".repeat(50))
		})
	})

	describe("saving", () => {
		it("should go back and show the new name in the profile and in the home", async () => {
			await renderEditProfile(
				USER_NAME,
				<>
					<Profile />
					<HomeScreen />
				</>,
			)
			expect(screen.getByTestId(HOME_SCREEN_TEST_IDS.GREETING)).toHaveTextContent(
				"Olá, Matheus!",
			)

			typeName(`  ${NEW_NAME}  `)
			await pressSave()

			expect(mockBack).toHaveBeenCalledTimes(1)
			expect(screen.getByTestId(PROFILE_SCREEN_TEST_IDS.NAME).props.children).toBe(
				NEW_NAME,
			)
			expect(screen.getByTestId(HOME_SCREEN_TEST_IDS.GREETING)).toHaveTextContent(
				"Olá, Joana!",
			)
			expect(
				screen.getByTestId(HOME_SCREEN_TEST_IDS.AVATAR, {
					includeHiddenElements: true,
				}),
			).toHaveTextContent("JD")
		})

		it("should keep the new name when the app opens again", async () => {
			await renderEditProfile()
			typeName(NEW_NAME)
			await pressSave()

			screen.unmount()
			queryClient.clear()
			render(<SignedInOnly />)

			await waitFor(() => expect(getNameInput().props.value).toBe(NEW_NAME))
		})

		it("should lock the field and the button while saving", async () => {
			const updateName = AuthRepo.updateName
			let finishSaving!: () => void
			const pendingSave = new Promise<void>((resolve) => (finishSaving = resolve))
			jest.spyOn(AuthRepo, "updateName").mockImplementationOnce(async (params) => {
				await pendingSave
				return updateName(params)
			})
			await renderEditProfile()
			typeName(NEW_NAME)

			await pressSave()

			await waitFor(() => expectSaveDisabled(true))
			expect(getNameInput().props.editable).toBe(false)
			expect(mockBack).not.toHaveBeenCalled()

			await act(async () => finishSaving())
			await waitFor(() => expect(mockBack).toHaveBeenCalledTimes(1))
		})

		it("should keep what was typed when it fails, and allow another try", async () => {
			jest.spyOn(AuthRepo, "updateName").mockRejectedValueOnce(new Error("failed"))
			await renderEditProfile()
			typeName(NEW_NAME)

			await pressSave()

			expect(await screen.findByTestId(IDS.SAVE_ERROR)).toHaveTextContent(
				"Erro ao salvar. Tente de novo.",
			)
			expect(getNameInput().props.value).toBe(NEW_NAME)
			expect(mockBack).not.toHaveBeenCalled()

			await pressSave()
			expect(screen.queryAllByTestId(IDS.SAVE_ERROR).length).toBe(0)
			expect(mockBack).toHaveBeenCalledTimes(1)
		})

		it("should discard what was typed when leaving without saving", async () => {
			await renderEditProfile()
			typeName(NEW_NAME)

			screen.unmount()
			render(<SignedInOnly />)

			await waitFor(() => expect(getNameInput().props.value).toBe(USER_NAME))
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

// Como no app, a tela só existe com o usuário já carregado
function SignedInOnly({ otherScreens }: { otherScreens?: React.ReactElement }) {
	const { auth } = useAuth()
	if (!auth) return null

	return (
		<>
			<EditProfile />
			{otherScreens}
		</>
	)
}

async function renderEditProfile(name = USER_NAME, otherScreens?: React.ReactElement) {
	await AuthRepo.signInAnonymous({ name })
	render(<SignedInOnly otherScreens={otherScreens} />)
	await screen.findByTestId(IDS.NAME_INPUT)
}

function getNameInput() {
	return screen.getByTestId(IDS.NAME_INPUT)
}

function typeName(name: string) {
	fireEvent.changeText(getNameInput(), name)
}

async function pressSave() {
	await act(async () => {
		fireEvent.press(screen.getByTestId(IDS.SAVE_BUTTON))
	})
}

function expectSaveDisabled(isDisabled: boolean) {
	expect(
		screen.getByTestId(IDS.SAVE_BUTTON).props.accessibilityState?.disabled ?? false,
	).toBe(isDisabled)
}
