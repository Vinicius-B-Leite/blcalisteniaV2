import Svg, { Circle, Path } from "react-native-svg"
import { Icon } from "../IconTypes"

export const IconHelp = ({ size, color, testID }: Icon.IconMapProp) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 12 12" fill="none" testID={testID}>
			<Circle cx="6" cy="6" r="5.25" stroke={color} strokeWidth="0.75" />
			<Path
				d="M4.75 4.75a1.25 1.25 0 1 1 1.9 1.07c-.4.25-.65.5-.65.93"
				stroke={color}
				strokeWidth="0.9"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Path
				d="M6 8.5v.01"
				stroke={color}
				strokeWidth="1.1"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	)
}
