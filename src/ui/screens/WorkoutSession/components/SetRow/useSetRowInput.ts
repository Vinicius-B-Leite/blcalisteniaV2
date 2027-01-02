import { useState } from "react"
import { TextInputProps } from "react-native"

type UseSetRowInputParams = Pick<TextInputProps, "onFocus" | "onBlur">

export const useSetRowInput = ({ onFocus, onBlur }: UseSetRowInputParams) => {
	const [isFocused, setIsFocused] = useState(false)

	const handleFocus: TextInputProps["onFocus"] = (event) => {
		setIsFocused(true)
		onFocus?.(event)
	}

	const handleBlur: TextInputProps["onBlur"] = (event) => {
		setIsFocused(false)
		onBlur?.(event)
	}

	return {
		states: { isFocused },
		actions: { handleFocus, handleBlur },
	}
}
