export type LogoutModalProps = {
	visible: boolean
	isLoggingOut: boolean
	hasLogoutFailed: boolean
	onClose(): void
	onConfirm(): void
}
