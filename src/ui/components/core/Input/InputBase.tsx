import { TextInput } from "react-native"
import { font } from "@/themes"
import { Input } from "./InputTypes"

// O campo sem visual e sem formulário. O Input.Field usa este; direto, só onde não há
// React Hook Form
export const InputBase = ({ maxFontSizeMultiplier, ...props }: Input.BaseProps) => (
	<TextInput
		{...props}
		maxFontSizeMultiplier={maxFontSizeMultiplier ?? font.maxScale.default}
	/>
)
