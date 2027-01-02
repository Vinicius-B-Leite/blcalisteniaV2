import { Pressable, View } from "react-native"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { Switch as SwitchTypes } from "./SwitchTypes"

export const Switch = ({
	value,
	onValueChange,
	disabled = false,
	accessibilityLabel,
	testID,
}: SwitchTypes.Props) => {
	const styles = useStyles(stylesTheme)

	return (
		<Pressable
			onPress={() => onValueChange?.(!value)}
			disabled={disabled}
			hitSlop={12}
			accessibilityRole="switch"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ checked: value, disabled }}
			testID={testID}
			style={[
				styles.track,
				value && styles.trackOn,
				disabled && styles.trackDisabled,
			]}>
			<View style={styles.thumb} />
		</Pressable>
	)
}
