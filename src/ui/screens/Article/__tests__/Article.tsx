import { Router, useLocalSearchParams, useRouter } from "expo-router"
import { fireEvent, render, screen } from "@/tests"
import { Article } from "../Article"
import { ARTICLE_SCREEN_TEST_IDS } from "../constants"
import { articleMocks } from "../__mocks__/articleMocks"

const IDS = ARTICLE_SCREEN_TEST_IDS
const HOME_PATH = "/(application)/(tabs)/home"
const { articles, unknownArticleId } = articleMocks

const mockBack = jest.fn()
const mockDismissTo = jest.fn()
const mockCanGoBack = jest.fn()

describe("Article Screen (Integration)", () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockCanGoBack.mockReturnValue(true)
		jest.mocked(useRouter).mockReturnValue({
			back: mockBack,
			dismissTo: mockDismissTo,
			canGoBack: mockCanGoBack,
		} as unknown as Router)
	})

	describe("content", () => {
		it.each(articles)(
			"should show the title and the text of $id",
			({ id, title, excerpts }) => {
				renderArticle(id)

				expect(screen.getByTestId(IDS.TITLE)).toHaveTextContent(title)
				excerpts.forEach((excerpt) => expectContent(excerpt))
				expect(screen.queryByTestId(IDS.NOT_FOUND)).toBeNull()
			},
		)

		it.each(articles)("should not leave markdown symbols in $id", ({ id }) => {
			renderArticle(id)

			expect(screen.getByTestId(IDS.CONTENT)).not.toHaveTextContent(/\*|#/)
		})

		it("should not tell to type the rest in seconds", () => {
			renderArticle("quanto-descansar")

			expect(screen.getByTestId(IDS.CONTENT)).not.toHaveTextContent(/digite 120/)
		})
	})

	describe("go back", () => {
		it("should return to the previous screen", () => {
			renderArticle(articles[0].id)

			pressGoBack()

			expect(mockBack).toHaveBeenCalledTimes(1)
			expect(mockDismissTo).not.toHaveBeenCalled()
		})

		it.each([articles[0].id, unknownArticleId])(
			"should go to the home when %s was opened without a previous screen",
			(id) => {
				mockCanGoBack.mockReturnValue(false)
				renderArticle(id)

				pressGoBack()

				expect(mockBack).not.toHaveBeenCalled()
				expectGoesHome()
			},
		)
	})

	describe("not found", () => {
		it("should tell that the article does not exist", () => {
			renderArticle(unknownArticleId)

			expect(screen.getByTestId(IDS.NOT_FOUND)).toBeTruthy()
			expect(screen.queryByTestId(IDS.CONTENT)).toBeNull()
		})

		it("should go to the home", () => {
			renderArticle(unknownArticleId)

			fireEvent.press(screen.getByTestId(IDS.GO_HOME_BUTTON))

			expectGoesHome()
		})
	})
})

// ─── Helpers ────────────────────────────────────────────────────────────────

function renderArticle(articleId: string) {
	jest.mocked(useLocalSearchParams).mockReturnValue({ articleId })
	render(<Article />)
}

function pressGoBack() {
	fireEvent.press(screen.getByTestId(IDS.GO_BACK_BUTTON))
}

function expectContent(text: string) {
	expect(screen.getByTestId(IDS.CONTENT)).toHaveTextContent(text, { exact: false })
}

function expectGoesHome() {
	expect(mockDismissTo).toHaveBeenCalledTimes(1)
	expect(mockDismissTo).toHaveBeenCalledWith(HOME_PATH)
}
