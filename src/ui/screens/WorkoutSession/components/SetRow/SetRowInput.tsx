import { Input } from "@/components/core"
import { useAppTheme } from "@/themes"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"
import { useSetRowInput } from "./useSetRowInput"

export const SetRowInput = ({
	style,
	value,
	onFocus,
	onBlur,
	...props
}: SetRow.InputProps) => {
	const { theme } = useAppTheme()
	const { variant } = useSetRowContext()
	const { states, actions } = useSetRowInput({ onFocus, onBlur })

	return (
		<Input.Base
			keyboardType="number-pad"
			placeholderTextColor={theme.content["text-variant"]}
			value={value}
			style={[
				variant.input,
				states.isFocused && variant.inputFocused,
				!value && variant.inputEmpty,
				style,
			]}
			onFocus={actions.handleFocus}
			onBlur={actions.handleBlur}
			{...props}
		/>
	)
}
