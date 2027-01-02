import { Animated } from "react-native"
import { Icon, Pressable } from "@/components/core"
import { useSetRowContext } from "./SetRowContext"
import { SetRow } from "./SetRowTypes"
import { useSetRowCheckButton } from "./useSetRowCheckButton"

export const SetRowCheckButton = (props: SetRow.CheckButtonProps) => {
	const { variant, isDone } = useSetRowContext()
	const { states } = useSetRowCheckButton(isDone)

	return (
		<Pressable.Root
			accessibilityRole="checkbox"
			accessibilityState={{ checked: isDone }}
			{...props}>
			<Animated.View
				style={[
					variant.checkButton,
					{
						backgroundColor: states.backgroundColor,
						borderColor: states.borderColor,
					},
				]}>
				<Animated.View style={{ transform: [{ scale: states.checkScale }] }}>
					<Icon
						name="check"
						size={20}
						variant={isDone ? "onBrand" : "secondary"}
					/>
				</Animated.View>
			</Animated.View>
		</Pressable.Root>
	)
}
