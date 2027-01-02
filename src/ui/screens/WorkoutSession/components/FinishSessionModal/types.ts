export type FinishSessionModalProps = {
	visible: boolean
	isSaving: boolean
	hasSaveFailed: boolean
	onClose: () => void
	onFinish: () => void
	onFinishWithoutSaving: () => void
}
