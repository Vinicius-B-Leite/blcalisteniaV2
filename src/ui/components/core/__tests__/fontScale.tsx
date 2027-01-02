import { ReactElement } from "react"
import { Dimensions, StyleSheet, View } from "react-native"
import { useForm } from "react-hook-form"
import { act, render, screen } from "@/tests"
import { font, useAppTheme } from "@/themes"
import { growLines } from "@/themes/utils/growLines"
import { Button, Header, Input, Markdown, Modal, Text, Toast } from ".."
import { TOAST_MESSAGE_TEST_ID } from "../Toast"

const { default: defaultLimit, sessionContent } = font.maxScale

describe("System font scale", () => {
	afterEach(() => jest.restoreAllMocks())

	describe("limit", () => {
		it("should limit a text without any prop", () => {
			renderTexts(<Text variant="heading">Oi</Text>)

			expect(getLimits()).toEqual([1.3])
		})

		it("should let a text have another limit", () => {
			renderTexts(
				<Text variant="heading" maxFontSizeMultiplier={sessionContent}>
					Oi
				</Text>,
			)

			expect(getLimits()).toEqual([2])
		})

		it("should keep the default limit when the prop is undefined", () => {
			renderTexts(
				<>
					<Text variant="heading" maxFontSizeMultiplier={undefined}>
						Oi
					</Text>
					<Input.Base maxFontSizeMultiplier={undefined} />
				</>,
			)

			expect(getLimits()).toEqual([defaultLimit, defaultLimit])
		})

		it("should follow the outer text in a nested one", () => {
			renderTexts(
				<Text variant="heading" maxFontSizeMultiplier={sessionContent}>
					Oi, <Text variant="title">você</Text>
					<View>
						<Text variant="title">aí</Text>
					</View>
				</Text>,
			)

			expect(getLimits()).toEqual([sessionContent, sessionContent, sessionContent])
		})

		it("should limit the button, the header and the modal title", () => {
			renderTexts(
				<>
					<Header.Root>
						<Header.HorizontalCenterTitle>Título</Header.HorizontalCenterTitle>
					</Header.Root>
					<Button.Root>
						<Button.Content>Salvar</Button.Content>
					</Button.Root>
					<Modal.Root visible onClose={() => {}}>
						<Modal.Title>Sair?</Modal.Title>
					</Modal.Root>
				</>,
			)

			expect(getLimits()).toEqual([defaultLimit, defaultLimit, defaultLimit])
		})

		it("should limit the label, the field and the error of an input", () => {
			renderTexts(<Form />)

			expect(getLimits()).toEqual([defaultLimit, defaultLimit, defaultLimit])
		})

		it("should limit the toast", () => {
			renderTexts(<></>)

			act(() => Toast.show({ variant: "error", message: "Erro" }))

			expect(
				screen.getByTestId(TOAST_MESSAGE_TEST_ID).props.maxFontSizeMultiplier,
			).toBe(defaultLimit)
		})

		// Os formatos que os artigos não usam caem no texto do React Native, dentro da biblioteca
		it("should limit every format of the markdown", () => {
			renderTexts(
				<Markdown>
					{[
						"# Um",
						"## Dois",
						"**negrito**, *itálico*, `código` e [link](https://a.com)",
						"linha\nquebrada  \nduas vezes",
						"- item",
						"1. item",
						"> citação",
						"```\nbloco\n```",
						"    recuado",
						"| a | b |\n| - | - |\n| c | d |",
					].join("\n\n")}
				</Markdown>,
			)

			const limits = getLimits({ isInherited: true })
			expect(limits.length).toBeGreaterThan(15)
			expect(new Set(limits)).toEqual(new Set([defaultLimit]))
		})
	})

	it("should keep the header title beside the back button, and not over it", () => {
		renderTexts(
			<Header.Root>
				<Header.GoBack />
				<Header.HorizontalCenterTitle testID="title">
					Treino de empurrar com o peso do corpo
				</Header.HorizontalCenterTitle>
			</Header.Root>,
		)

		const { position, flex } = StyleSheet.flatten(
			screen.getByTestId("title").props.style,
		)
		expect(position).toBeUndefined()
		expect(flex).toBe(1)
	})

	describe("scale for the styles", () => {
		it.each([
			{ system: 0.8, expected: 1 },
			{ system: 1, expected: 1 },
			{ system: 1.2, expected: 1.2 },
			{ system: 3.1, expected: defaultLimit },
		])("should be $expected when the system uses $system", ({ system, expected }) => {
			mockSystemFontScale(system)

			renderTexts(<FontScale />)

			expect(screen.getByTestId("font-scale").props.children).toBe(expected)
		})

		it("should allow one more line only when the font is larger", () => {
			expect(growLines(1, 1)).toBe(1)
			expect(growLines(1, 1.2)).toBe(2)
			expect(growLines(2, 1.3)).toBe(3)
		})
	})
})

const renderTexts = (children: ReactElement) =>
	render(<View testID="texts">{children}</View>)

type TestNode = ReturnType<typeof screen.getByTestId>

// O limite de cada texto e campo desenhado. Com isInherited, um texto sem limite vale o do texto
// em volta, como no aparelho
function getLimits({ isInherited = false } = {}) {
	const isText = ({ type }: TestNode) =>
		(type as unknown) === "Text" || (type as unknown) === "TextInput"

	const getLimit = (node: TestNode): number | undefined => {
		const { maxFontSizeMultiplier } = node.props
		if (maxFontSizeMultiplier !== undefined || !isInherited) {
			return maxFontSizeMultiplier
		}
		let parent = node.parent
		while (parent && !isText(parent)) parent = parent.parent
		return parent ? getLimit(parent) : undefined
	}

	return screen.getByTestId("texts").findAll(isText).map(getLimit)
}

function Form() {
	const { control } = useForm({ defaultValues: { name: "" } })

	return (
		<Input.Root control={control} name="name">
			<Input.Label>Nome</Input.Label>
			<Input.FieldWrapper>
				<Input.Field />
			</Input.FieldWrapper>
			<Input.Error>Obrigatório</Input.Error>
		</Input.Root>
	)
}

function FontScale() {
	const { fontScale } = useAppTheme()
	return (
		<Text variant="heading" testID="font-scale">
			{fontScale}
		</Text>
	)
}

function mockSystemFontScale(fontScale: number) {
	const window = Dimensions.get("window")
	jest.spyOn(Dimensions, "get").mockReturnValue({ ...window, fontScale })
}
