import { StyleProp, StyleSheet, View, ViewStyle } from "react-native"
import { useAppTheme, spacings } from "@/themes"
import { StatusBar } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { KeyboardAware } from "../KeyboardAware"
import { Screen as ScreenTypes } from "./ScreenTypes"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"

const useTabBarHeight = () => {
	try {
		return useBottomTabBarHeight()
	} catch {
		return 0
	}
}

export const Screen = ({
	children,
	scrollable = false,
	nestedScrollEnabled = false,
	style,
	...rest
}: ScreenTypes.Props) => {
	const { theme } = useAppTheme()
	const { bottom, top } = useSafeAreaInsets()

	const height = useTabBarHeight()

	const defaultPaddingBottom = Math.max(bottom, spacings.padding[20]) + height
	const { paddingBottom = defaultPaddingBottom } = StyleSheet.flatten(style) ?? {}

	const containerStyle: StyleProp<ViewStyle> = [
		{
			backgroundColor: theme.surface.background,
			flex: 1,
			height: "100%",
			paddingHorizontal: spacings.padding[20],
			paddingTop: Math.max(top, spacings.padding[20]) + spacings.padding[4],
			paddingBottom: defaultPaddingBottom,
		},
		...[scrollable ? [] : [style]],
	]

	const contentContainerStyle: StyleProp<ViewStyle> = [
		{
			paddingBottom: defaultPaddingBottom,
		},
		...[scrollable ? [style] : []],
	]

	const Container = scrollable ? KeyboardAware.Scroll : View

	return (
		<KeyboardAware.Root
			// O teclado cobre a tab bar e a área segura, que já têm espaço reservado
			bottomSpace={typeof paddingBottom === "number" ? paddingBottom : 0}
			style={{ flex: 1, backgroundColor: theme.surface.background }}>
			<Container
				style={containerStyle}
				contentContainerStyle={contentContainerStyle}
				showsVerticalScrollIndicator={false}
				{...rest}>
				<StatusBar style={theme.mode === "dark" ? "light" : "dark"} translucent />
				{children}
			</Container>
		</KeyboardAware.Root>
	)
}
