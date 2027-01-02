import Svg, { Circle, Path } from "react-native-svg"
import { Icon } from "../IconTypes"

export const IconTheme = ({ size, color, testID }: Icon.IconMapProp) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none" testID={testID}>
			<Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth="1.75" />
			<Path
				d="M12 7.5C14.4853 7.5 16.5 9.51472 16.5 12C16.5 14.4853 14.4853 16.5 12 16.5V7.5Z"
				fill={color}
			/>
			<Path
				d="M12 2V3.75M12 20.25V22M22 12H20.25M3.75 12H2M19.0711 4.92893L17.8336 6.16637M6.16637 17.8336L4.92893 19.0711M19.0711 19.0711L17.8336 17.8336M6.16637 6.16637L4.92893 4.92893"
				stroke={color}
				strokeWidth="1.75"
				strokeLinecap="round"
			/>
		</Svg>
	)
}
