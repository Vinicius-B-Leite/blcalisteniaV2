export namespace Switch {
	export type Props = {
		value: boolean
		onValueChange?(value: boolean): void
		disabled?: boolean
		accessibilityLabel: string // nome da opção no leitor de tela
		testID?: string
	}
}
