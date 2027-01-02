import { ThemeType, spacings, radius } from "@/themes"
import { EdgeInsets } from "react-native-safe-area-context"

export const TAB_BAR_INDICATOR_SIZE = 55
export const TAB_GAP = spacings.gap[12]
const TAB_BAR_PADDING = spacings.padding[12]
const TAB_BAR_BORDER = 1
const TAB_BAR_HEIGHT = TAB_BAR_INDICATOR_SIZE + (TAB_BAR_PADDING + TAB_BAR_BORDER) * 2

// Vai no tabBarStyle do navegador, que avisa o Screen. Sem isso, ele supõe a altura da
// barra padrão do iOS, menor que esta, e a barra pode cobrir o fim das telas
export const TAB_BAR_RESERVED_HEIGHT = TAB_BAR_HEIGHT + spacings.gap[2]

// A barra flutua sobre a tela. Quem rola por baixo dela precisa saber até onde ela vai.
export const getTabBarBottom = (insets: EdgeInsets) =>
	Math.max(insets.bottom, spacings.padding[20])
export const getTabBarSpace = (insets: EdgeInsets) =>
	getTabBarBottom(insets) + TAB_BAR_HEIGHT

export const createStyles = (theme: ThemeType, insets: EdgeInsets) => ({
	container: {
		position: "absolute" as const,
		bottom: getTabBarBottom(insets),
		left: 0,
		right: 0,
		alignItems: "center" as const,
	},
	tabBar: {
		flexDirection: "row" as const,
		backgroundColor: theme.surface.container,
		borderRadius: radius.full,
		borderWidth: TAB_BAR_BORDER,
		borderColor: theme.border.default,
		paddingHorizontal: TAB_BAR_PADDING,
		paddingVertical: TAB_BAR_PADDING,
		gap: TAB_GAP,
		alignItems: "center" as const,
		position: "relative" as const,
	},
	activeIndicator: {
		position: "absolute" as const,
		width: TAB_BAR_INDICATOR_SIZE,
		height: TAB_BAR_INDICATOR_SIZE,
		borderRadius: radius.full,
		backgroundColor: theme.action["brand-background"],
		left: spacings.padding[12],
		zIndex: 1,
	},
	tabButton: {
		width: TAB_BAR_INDICATOR_SIZE,
		height: TAB_BAR_INDICATOR_SIZE,
		borderRadius: radius.full,
		alignItems: "center" as const,
		justifyContent: "center" as const,
		backgroundColor: theme.surface.background,
		borderWidth: 1,
		borderColor: theme.border.default,
		zIndex: 10,
	},
	tabButtonActive: {
		backgroundColor: "transparent",
		borderColor: "transparent",
	},
})
