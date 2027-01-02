import { ModalRoot } from "./ModalRoot"
import { ModalHeader } from "./ModalHeader"
import { ModalTitle } from "./ModalTitle"
import { ModalContent } from "./ModalContent"

export const Modal = {
	Root: ModalRoot,
	Header: ModalHeader,
	Title: ModalTitle,
	Content: ModalContent,
}

export { useModalContext } from "./ModalContext"
export { type Modal as ModalTypes } from "./ModalTypes"
