import { readdirSync, readFileSync } from "fs"
import { join, relative } from "path"
import * as ts from "typescript"

// Lê o código do app e falha quando um texto escapa do limite de fonte. Assim ninguém precisa
// conferir tela por tela: veja "Fonte do sistema" no AGENTS.md

const SRC = join(__dirname, "../../../..")
const TEST_FOLDERS = ["__tests__", "__mocks__", "tests"]

// Os únicos que podem desenhar o texto do React Native: são eles que aplicam o limite
const LIMITED_COMPONENTS = [
	"ui/components/core/Text/Text.tsx",
	"ui/components/core/Input/InputBase.tsx",
]

const REPLACEMENTS: Record<string, string> = {
	Text: 'use o Text de "@/components/core"',
	TextInput:
		'use o Input de "@/components/core" (Input.Base se não houver React Hook Form)',
	Button: 'use o Button de "@/components/core"',
}

// Desenha com o texto do React Native: fora do core, passaria do limite
const MARKDOWN_LIBRARY = "react-native-markdown-renderer"
const MARKDOWN_FOLDER = "ui/components/core/Markdown/"

const getRootName = (node: ts.Expression): string | undefined => {
	if (ts.isIdentifier(node)) return node.text
	return ts.isPropertyAccessExpression(node) ? getRootName(node.expression) : undefined
}

// `styles.Text` e `{ Text: ... }` só têm o mesmo nome
const isOnlyAName = (node: ts.Identifier) =>
	(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) ||
	(ts.isPropertyAssignment(node.parent) && node.parent.name === node)

// TextInput.State diz qual campo está em uso, e não desenha nada
const isFieldState = ({ parent }: ts.Identifier) =>
	ts.isPropertyAccessExpression(parent) && parent.name.text === "State"

function findUnlimitedTexts(file: string, code: string): string[] {
	if (LIMITED_COMPONENTS.includes(file)) return []

	const source = ts.createSourceFile(
		file,
		code,
		ts.ScriptTarget.Latest,
		true,
		ts.ScriptKind.TSX,
	)
	const problems: string[] = []
	const nativeTexts = new Map<string, string>() // nome no arquivo → nome no React Native
	const nativeGroups = new Set<string>() // Animated e import * as RN

	const report = (node: ts.Node, problem: string) => {
		const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
		problems.push(`${file}:${line + 1} ${problem}`)
	}
	const reportNativeText = (node: ts.Node, name: string) =>
		report(
			node,
			`${name} do React Native não tem o limite de fonte do app: ${REPLACEMENTS[name]}`,
		)

	const readImport = (node: ts.ImportDeclaration) => {
		if (!ts.isStringLiteral(node.moduleSpecifier) || node.importClause?.isTypeOnly) {
			return
		}
		const path = node.moduleSpecifier.text

		if (path === MARKDOWN_LIBRARY && !file.startsWith(MARKDOWN_FOLDER)) {
			report(
				node,
				`${MARKDOWN_LIBRARY} não tem o limite de fonte do app: use o Markdown de "@/components/core"`,
			)
		}

		const deepName = path.split("/").at(-1) ?? ""
		if (path.startsWith("react-native/") && deepName in REPLACEMENTS) {
			reportNativeText(node, deepName)
		}

		const bindings = node.importClause?.namedBindings
		if (path !== "react-native" || !bindings) return

		if (ts.isNamespaceImport(bindings)) {
			nativeGroups.add(bindings.name.text)
			return
		}
		bindings.elements.forEach(({ isTypeOnly, propertyName, name }) => {
			const nativeName = (propertyName ?? name).text
			if (isTypeOnly) return
			if (nativeName in REPLACEMENTS) nativeTexts.set(name.text, nativeName)
			if (nativeName === "Animated") nativeGroups.add(name.text)
		})
	}

	const checkLimit = (node: ts.JsxAttribute | ts.PropertyAssignment) => {
		if (node.name.getText(source) !== "maxFontSizeMultiplier") return
		if (/\bmaxScale\b/.test(node.initializer?.getText(source) ?? "")) return
		report(
			node,
			"maxFontSizeMultiplier com valor próprio: o Text e o Input já têm o limite padrão; para outro, crie um nome em font.maxScale, no tema",
		)
	}

	const visit = (node: ts.Node) => {
		if (ts.isTypeNode(node)) return
		if (ts.isImportDeclaration(node)) {
			readImport(node)
			return
		}
		if (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) checkLimit(node)

		if (
			ts.isPropertyAccessExpression(node) &&
			node.name.text in REPLACEMENTS &&
			nativeGroups.has(getRootName(node) ?? "")
		) {
			reportNativeText(node, node.name.text)
		}

		// A tag de fechamento repetiria o aviso da de abertura
		if (ts.isIdentifier(node) && !ts.isJsxClosingElement(node.parent)) {
			const nativeName = nativeTexts.get(node.text)
			if (nativeName && !isOnlyAName(node) && !isFieldState(node)) {
				reportNativeText(node, nativeName)
			}
		}

		if (!ts.isJsxClosingElement(node)) ts.forEachChild(node, visit)
	}

	visit(source)
	return problems
}

function getAppFiles(folder = SRC): string[] {
	return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
		const path = join(folder, entry.name)
		if (entry.isDirectory()) {
			return TEST_FOLDERS.includes(entry.name) ? [] : getAppFiles(path)
		}
		return /\.[jt]sx?$/.test(entry.name) ? [path] : []
	})
}

describe("font scale guard", () => {
	it("should keep every text of the app under the font limit", () => {
		const files = getAppFiles()
		const problems = files.flatMap((path) =>
			findUnlimitedTexts(relative(SRC, path), readFileSync(path, "utf8")),
		)

		expect(files.length).toBeGreaterThan(0)
		expect(problems).toEqual([])
	})

	it.each([
		["Text", `import { Text } from "react-native"; <Text>Oi</Text>`],
		["a renamed Text", `import { Text as T } from "react-native"; <T>Oi</T>`],
		["TextInput", `import { TextInput } from "react-native"; <TextInput />`],
		["Button", `import { Button } from "react-native"; <Button title="Oi" />`],
		["a wrapped Text", `import { Text } from "react-native"; const A = wrap(Text)`],
		["Animated.Text", `import { Animated } from "react-native"; <Animated.Text />`],
		["a namespace import", `import * as RN from "react-native"; <RN.Text />`],
		["a deep import", `import Text from "react-native/Libraries/Text/Text"`],
		["the markdown library", `import Markdown from "react-native-markdown-renderer"`],
		["a limit of its own", `<Text maxFontSizeMultiplier={3}>Oi</Text>`],
		["no limit", `const props = { maxFontSizeMultiplier: 0 }`],
	])("should point out %s", (_, code) => {
		const problems = findUnlimitedTexts("ui/screens/Example.tsx", code)

		expect(problems).toHaveLength(1)
		expect(problems[0]).toMatch(/^ui\/screens\/Example\.tsx:1 /)
	})

	it.each([
		["the core Text", `import { Text } from "@/components/core"; <Text>Oi</Text>`],
		["a type import", `import type { Text } from "react-native"; type A = typeof Text`],
		[
			"a type-only use",
			`import { TextInput } from "react-native"; const ref = useRef<TextInput>(null)`,
		],
		[
			"the field in use",
			`import { TextInput } from "react-native"; TextInput.State.currentlyFocusedInput()`,
		],
		[
			"a limit of the theme",
			`<Text maxFontSizeMultiplier={font.maxScale.sessionContent} />`,
		],
	])("should accept %s", (_, code) => {
		expect(findUnlimitedTexts("ui/screens/Example.tsx", code)).toEqual([])
	})
})
