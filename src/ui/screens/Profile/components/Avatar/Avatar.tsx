import Svg, { Circle, Path } from "react-native-svg"
import { useAppTheme } from "@/themes"

const AVATAR_WIDTH = 74
const AVATAR_HEIGHT = 92

// Igual para todos até existir foto de perfil
export const Avatar = () => {
	const { theme } = useAppTheme()

	return (
		<Svg
			width={AVATAR_WIDTH}
			height={AVATAR_HEIGHT}
			viewBox={`0 0 ${AVATAR_WIDTH} ${AVATAR_HEIGHT}`}
			fill={theme.surface.brand}>
			<Circle cx="37" cy="18.5" r="18.5" />
			<Path d="M37 51C57.5 51 74 59.5 74 73C74 87 65 92 37 92C9 92 0 87 0 73C0 59.5 16.5 51 37 51Z" />
		</Svg>
	)
}
