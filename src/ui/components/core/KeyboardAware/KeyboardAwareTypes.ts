import { PropsWithChildren } from "react"
import { NativeSyntheticEvent, ScrollViewProps, StyleProp, ViewStyle } from "react-native"

export namespace KeyboardAware {
	export type RootProps = PropsWithChildren<{
		// Espaço já vazio embaixo do conteúdo, que o teclado pode cobrir
		bottomSpace?: number
		style?: StyleProp<ViewStyle>
	}>

	export type ScrollProps = ScrollViewProps

	// O foco do campo sobe por todos os componentes em volta dele, mas os tipos do React
	// Native ainda não têm o onFocus nesses componentes. Por isso ele vai em um objeto
	export type FocusHandlers = {
		onFocus: (event: NativeSyntheticEvent<unknown>) => void
	}
}
