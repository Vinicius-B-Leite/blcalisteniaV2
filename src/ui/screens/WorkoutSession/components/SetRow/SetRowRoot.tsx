import { View } from "react-native"
import { useAppTheme } from "@/themes"
import { SetRowProvider } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"
import { setRowVariants } from "./SetRowVariants"

export const SetRowRoot = ({
	children,
	variant = "pending",
	style,
	...props
}: SetRow.RootProps) => {
	const { theme } = useAppTheme()

	const currentVariant = setRowVariants(theme)[variant]

	return (
		<SetRowProvider value={{ variant: currentVariant, isDone: variant === "done" }}>
			<View style={[currentVariant.container, style]} {...props}>
				{children}
			</View>
		</SetRowProvider>
	)
}
