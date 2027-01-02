import { View } from "react-native"
import { Text } from "@/components/core"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"

export const SetRowNumber = ({ children }: SetRow.NumberProps) => {
	const { variant } = useSetRowContext()

	return (
		<View style={variant.number}>
			<Text {...variant.numberText}>{children}</Text>
		</View>
	)
}
