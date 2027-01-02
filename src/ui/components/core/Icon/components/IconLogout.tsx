import Svg, { Path } from "react-native-svg"
import { Icon } from "../IconTypes"

export const IconLogout = ({ size, color, testID }: Icon.IconMapProp) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none" testID={testID}>
			<Path
				d="M14 4H6C5.44772 4 5 4.44772 5 5V19C5 19.5523 5.44772 20 6 20H14"
				stroke={color}
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Path
				d="M10 12H20M20 12L16.5 8.5M20 12L16.5 15.5"
				stroke={color}
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	)
}
