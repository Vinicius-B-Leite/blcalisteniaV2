import { Text } from "../Text/Text"
import { useButtonContext } from "./ButtonContext"
import { Button } from "./ButtonTypes"
import { ActivityIndicator } from "react-native"
import { useAppTheme } from "@/themes/hooks"

export const ButtonContent = ({ children, style, ...props }: Button.ContentProps) => {
	const { theme } = useAppTheme()
	const { variant, isLoading } = useButtonContext()

	if (isLoading) {
		return <ActivityIndicator size={24} color={theme.content["always-white"]} />
	}
	return (
		<Text
			{...variant.content}
			// Para o texto que quebra a linha, como com a fonte do sistema aumentada
			style={[{ textAlign: "center" }, variant.content.style, style]}
			{...props}>
			{children}
		</Text>
	)
}
