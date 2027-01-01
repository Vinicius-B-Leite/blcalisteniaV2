import { PropsWithChildren } from "react"
import { ModalProps, TextProps, ViewProps } from "react-native"

export namespace Modal {
	export type RootProps = PropsWithChildren<{
		visible: boolean
		onClose: () => void
		isCloseDisabled?: boolean
		avoidKeyboard?: boolean // sobe com o teclado, para modais com campos perto do fim
		animationType?: ModalProps["animationType"]
	}>

	export type TitleProps = PropsWithChildren<Pick<TextProps, "maxFontSizeMultiplier">>

	export type ContextType = {
		onClose: () => void
	}

	export type ContentProps = PropsWithChildren<ViewProps>
}
