import { TouchableOpacity } from "react-native"
import { useAppTheme } from "@/themes"
import { ButtonProvider } from "./ButtonContext"
import { Button } from "./ButtonTypes"
import { buttonVariants } from "./ButtonVariants"

export const ButtonRoot = ({
	children,
	variant = "primary",
	style,
	disabled,
	isLoading,
	...props
}: Button.RootProps) => {
	const { theme } = useAppTheme()

	const variants = buttonVariants(theme)

	const isDisabled = disabled || isLoading

	let currentVariant = variants[variant]
	if (isDisabled) {
		currentVariant = variants[variant === "ghost" ? "ghostDisabled" : "disabled"]
	}

	return (
		<ButtonProvider value={{ variant: currentVariant, isLoading }}>
			<TouchableOpacity
				disabled={isDisabled}
				activeOpacity={0.8}
				style={[currentVariant.root, style]}
				{...props}>
				{children}
			</TouchableOpacity>
		</ButtonProvider>
	)
}
