import { Text } from "@/components/core"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"

export const SetRowTitle = ({ children, ...props }: SetRow.TitleProps) => {
	const { variant } = useSetRowContext()

	return (
		<Text {...variant.title} {...props}>
			{children}
		</Text>
	)
}
