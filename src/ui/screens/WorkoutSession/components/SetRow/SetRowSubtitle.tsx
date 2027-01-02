import { Text } from "@/components/core"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"

export const SetRowSubtitle = ({ children, ...props }: SetRow.SubtitleProps) => {
	const { variant } = useSetRowContext()

	return (
		<Text {...variant.subtitle} {...props}>
			{children}
		</Text>
	)
}
