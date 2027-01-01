import { TextInput } from "react-native"
import { Controller, FieldValues } from "react-hook-form"
import { useInputContext } from "./InputContext"
import { inputMasks } from "./InputMasks"
import { Input } from "./InputTypes"
import { useAppTheme } from "../../../theme/hooks/useAppTheme"

export const InputField = <T extends FieldValues = any>({
	style,
	placeholderTextColor,
	mask,
	...props
}: Input.FieldProps) => {
	const { variant, inputRef, control, name } = useInputContext<T>()
	const { theme } = useAppTheme()
	const maskRule = mask && inputMasks[mask]

	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, onBlur, value } }) => {
				const handleChangeText = (text: string) =>
					onChange(maskRule ? maskRule.format(text) : text)

				const handleBlur = () => {
					const normalizedValue = maskRule ? maskRule.normalize(value) : value
					// Sem mudança, não chama: validaria um campo em que ninguém digitou
					if (normalizedValue !== value) onChange(normalizedValue)
					onBlur()
				}

				return (
					<TextInput
						ref={inputRef}
						style={[variant.field.input, style]}
						placeholderTextColor={
							placeholderTextColor || theme.content["text-variant"]
						}
						onChangeText={handleChangeText}
						onBlur={handleBlur}
						value={value}
						{...props}
					/>
				)
			}}
		/>
	)
}
