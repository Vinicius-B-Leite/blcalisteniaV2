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
		<Text {...variant.content} style={[variant.content.style, style]} {...props}>
			{children}
		</Text>
	)
}
