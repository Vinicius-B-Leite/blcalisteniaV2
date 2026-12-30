export type ExitConfirmationModalProps = {
	visible: boolean
	doneSetsCount: number
	isSaving: boolean
	onClose: () => void
	onConfirm: () => void
}
