import { InputRoot } from "./InputRoot"
import { InputLabel } from "./InputLabel"
import { InputFieldWrapper } from "./InputFieldWrapper"
import { InputField } from "./InputField"
import { InputError } from "./InputError"
import { InputBase } from "./InputBase"

export const Input = {
	Root: InputRoot,
	Label: InputLabel,
	FieldWrapper: InputFieldWrapper,
	Field: InputField,
	Error: InputError,
	Base: InputBase,
}

export { type Input as InputTypes } from "./InputTypes"
export { inputVariants, inputVariantsKeys } from "./InputVariants"
export { INPUT_MASKS } from "./InputMasks"
