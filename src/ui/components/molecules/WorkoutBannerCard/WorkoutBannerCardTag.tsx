import { View } from "react-native"
import { Text } from "../../core"
import { useWorkoutBannerCardContext } from "./WorkoutBannerCardContext"
import { WorkoutBannerCard } from "./WorkoutBannerCardTypes"

export const WorkoutBannerCardTag = ({
	children,
	testID,
}: WorkoutBannerCard.TagProps) => {
	const { variant } = useWorkoutBannerCardContext()
	return (
		<View style={variant.tag} testID={testID}>
			<Text {...variant.tagText}>{children}</Text>
		</View>
	)
}
