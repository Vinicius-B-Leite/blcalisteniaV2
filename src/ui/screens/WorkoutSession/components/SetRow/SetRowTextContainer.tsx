import { View } from "react-native"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"

export const SetRowTextContainer = ({ children }: SetRow.TextContainerProps) => {
	const { variant } = useSetRowContext()

	return <View style={variant.textContainer}>{children}</View>
}
