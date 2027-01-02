import { StyleProp, StyleSheet, View, ViewStyle } from "react-native"
import { useAppTheme, spacings } from "@/themes"
import { StatusBar } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { KeyboardAware } from "../KeyboardAware"
import { getScreenBottom, getTabBarBottom } from "./bottomSpace"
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
	const insets = useSafeAreaInsets()
	const tabBarHeight = useTabBarHeight()

	const defaultPaddingBottom =
		tabBarHeight > 0
			? getTabBarBottom(insets) + tabBarHeight
			: getScreenBottom(insets)
	const { paddingBottom = defaultPaddingBottom } = StyleSheet.flatten(style) ?? {}

	const fillStyle: ViewStyle = {
		backgroundColor: theme.surface.background,
		flex: 1,
		height: "100%",
	}

	const contentStyle: StyleProp<ViewStyle> = [
		{
			paddingHorizontal: spacings.padding[20],
			paddingTop:
				Math.max(insets.top, spacings.padding[20]) + spacings.padding[4],
			paddingBottom: defaultPaddingBottom,
		},
		style,
	]

	const Container = scrollable ? KeyboardAware.Scroll : View

	return (
		<KeyboardAware.Root
			// O teclado cobre a tab bar e a área segura, que já têm espaço reservado
			bottomSpace={typeof paddingBottom === "number" ? paddingBottom : 0}
			style={{ flex: 1, backgroundColor: theme.surface.background }}>
			<Container
				// Com rolagem, as margens vão no conteúdo: no Android, a margem de cima do
				// ScrollView fica fora do limite da rolagem, e o fim da tela não aparece
				style={scrollable ? fillStyle : [fillStyle, contentStyle]}
				contentContainerStyle={scrollable ? contentStyle : undefined}
				showsVerticalScrollIndicator={false}
				{...rest}>
				<StatusBar style={theme.mode === "dark" ? "light" : "dark"} translucent />
				{children}
			</Container>
		</KeyboardAware.Root>
	)
}
