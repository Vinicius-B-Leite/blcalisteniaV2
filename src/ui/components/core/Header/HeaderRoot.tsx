import { Children, isValidElement, ReactNode } from "react"
import { View } from "react-native"
import { Header } from "./HeaderTypes"
import { HeaderHorizontalCenterTitle } from "./HeaderVerticalCenterTitle"
import { styles } from "./styles"

const isCenterTitle = (child: ReactNode) =>
	isValidElement(child) && child.type === HeaderHorizontalCenterTitle

export const HeaderRoot = ({ children, style, ...props }: Header.RootProps) => {
	const items = Children.toArray(children)

	return (
		<View style={[styles.root, style]} {...props}>
			{/* Do lado sem botão, um espaço igual mantém o título no centro */}
			{isCenterTitle(items.at(0)) && <View style={styles.emptySide} />}
			{children}
			{isCenterTitle(items.at(-1)) && <View style={styles.emptySide} />}
		</View>
	)
}
