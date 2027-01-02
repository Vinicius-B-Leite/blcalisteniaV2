import { View } from "react-native"
import { RenderFunction, RenderRules } from "react-native-markdown-renderer"
import { Text } from "../Text"
import { stylesTheme } from "./styles"

type Styles = ReturnType<typeof stylesTheme>

// Fora de um textgroup, a biblioteca usa o texto do React Native, sem o limite de fonte do
// app. Os formatos de dentro dele, como o itálico, já seguem o limite do texto em volta
const renderRawBlock: RenderFunction = (node) => (
	<Text key={node.key} variant="title-small-reg">
		{node.type === "hardbreak" ? "\n" : node.content}
	</Text>
)

// Só os formatos usados nos artigos. Os outros caem na aparência padrão da biblioteca
export const createMarkdownRules = (styles: Styles): RenderRules => {
	const renderList: RenderFunction = (node, children) => (
		<View key={node.key} style={styles.list}>
			{children}
		</View>
	)

	return {
		paragraph: (node, children) => <View key={node.key}>{children}</View>,
		heading2: (node, children) => (
			<View key={node.key} style={styles.subtitle}>
				{children}
			</View>
		),
		bullet_list: renderList,
		ordered_list: renderList,
		list_item: (node, children, [list]) => (
			<View key={node.key} style={styles.listItem}>
				<Text variant="title-small-reg" style={styles.listItemMarker}>
					{list.type === "ordered_list" ? `${node.index + 1}.` : "•"}
				</Text>
				<View style={styles.listItemContent}>{children}</View>
			</View>
		),
		// Agrupa o texto corrido de um bloco, com os trechos em negrito dentro dele
		textgroup: (node, children, [block]) => (
			<Text
				key={node.key}
				variant={
					block?.type === "heading2" ? "title-large-bold" : "title-small-reg"
				}>
				{children}
			</Text>
		),
		strong: (node, children) => (
			<Text key={node.key} variant="title-small-reg" style={styles.strong}>
				{children}
			</Text>
		),
		text: (node) => node.content,
		code_block: renderRawBlock,
		fence: renderRawBlock,
		html_block: renderRawBlock,
		hardbreak: renderRawBlock,
		unknown: renderRawBlock,
	}
}
