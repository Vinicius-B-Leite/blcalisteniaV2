import Svg, { Path } from "react-native-svg"
import { useAppTheme } from "@/themes"
import { TORSO } from "./constants"

export const Torso = () => {
	const { theme } = useAppTheme()
	const color = theme.surface.brand

	return (
		<Svg width={TORSO.width} height={TORSO.height} viewBox="-40 -10 80 164">
			<Path
				d="M-29 3H29L18 72H-18Z"
				fill={color}
				stroke={color}
				strokeWidth={20}
				strokeLinejoin="round"
			/>
			<Path
				d="M-10 75V144M10 75V144"
				stroke={color}
				strokeWidth={18}
				strokeLinecap="round"
			/>
		</Svg>
	)
}
