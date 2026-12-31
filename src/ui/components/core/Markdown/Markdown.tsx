import { useMemo } from "react"
import MarkdownRenderer, { MarkdownIt } from "react-native-markdown-renderer"
import { useStyles } from "@/themes"
import { createMarkdownRules } from "./MarkdownRules"
import { Markdown as MarkdownTypes } from "./MarkdownTypes"
import { stylesTheme } from "./styles"

// O padrão da biblioteca troca aspas e reticências. Aqui o texto aparece como foi escrito
const parser = MarkdownIt({ typographer: false })

// Só esta pasta conhece a biblioteca: para trocá-la, basta mudar o que está aqui
export const Markdown = ({ children }: MarkdownTypes.Props) => {
	const styles = useStyles(stylesTheme)
	const rules = useMemo(() => createMarkdownRules(styles), [styles])
	const rendererStyle = useMemo(() => ({ root: styles.root }), [styles])

	return (
		<MarkdownRenderer markdownit={parser} rules={rules} style={rendererStyle}>
			{children}
		</MarkdownRenderer>
	)
}
