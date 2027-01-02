import { PropsWithChildren } from "react"
import { ModalProps, ViewProps } from "react-native"

export namespace Modal {
	export type RootProps = PropsWithChildren<{
		visible: boolean
		onClose: () => void
		isCloseDisabled?: boolean
		animationType?: ModalProps["animationType"]
	}>

	export type TitleProps = PropsWithChildren

	export type ContextType = {
		onClose: () => void
		/** Desce o modal e, no fim, chama a ação no lugar do onClose do Root: é ela quem
		 * precisa fechar. Para sair do modal para outra tela */
		closeThen: (action: () => void) => void
	}

	export type ContentProps = PropsWithChildren<ViewProps>
}
