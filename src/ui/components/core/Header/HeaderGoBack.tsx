import { useRouter } from "expo-router"
import { Icon } from "../Icon"
import { Header } from "./HeaderTypes"
import { GO_BACK_SIZE } from "./styles"

export const HeaderGoBack = ({ children }: Header.GoBackProps) => {
	const router = useRouter()

	const handleGoBack = () => {
		console.log("Go back")
		router.back()
	}

	if (children) {
		return children
	}

	return (
		<Icon
			name={"leftArrow"}
			size={GO_BACK_SIZE}
			onPress={handleGoBack}
			pressableStyle={{ zIndex: 20 }}
		/>
	)
}
