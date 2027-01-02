import { ReactElement } from "react"
import { ScrollView, StyleSheet, View } from "react-native"
import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs"
import { EdgeInsets, SafeAreaInsetsContext } from "react-native-safe-area-context"
import { getTabBarSpace, TAB_BAR_RESERVED_HEIGHT } from "@/components/molecules"
import { act, render, screen } from "@/tests"
import { getTabBarBottom, Screen, Text, Toast } from ".."

const SCREEN_ID = "screen"
const STATUS_BAR = 40
const TAB_BAR_HEIGHT = 81

// Altura da barra do sistema em cada tipo de aparelho
const NO_BAR = 0
const GESTURE_BAR = 24
const THREE_BUTTON_BAR = 48

// O customRender já traz o Toast, com uma barra deste tamanho
const RENDER_SYSTEM_BAR = 10

const SYSTEM_BARS = [NO_BAR, GESTURE_BAR, THREE_BUTTON_BAR]

describe("Space at the bottom of the screen", () => {
	it.each(SYSTEM_BARS)(
		"should keep the content away from a system bar of %i",
		(systemBar) => {
			renderWithSystemBar(
				<Screen testID={SCREEN_ID}>
					<Text variant="body-small-reg">content</Text>
				</Screen>,
				systemBar,
			)

			const { paddingBottom } = StyleSheet.flatten(
				screen.getByTestId(SCREEN_ID).props.style,
			)
			expect(paddingBottom - systemBar).toBe(20)
		},
	)

	it.each(SYSTEM_BARS)(
		"should keep the content away from the tab bar over a system bar of %i",
		(systemBar) => {
			renderWithSystemBar(
				<BottomTabBarHeightContext.Provider value={TAB_BAR_RESERVED_HEIGHT}>
					<Screen testID={SCREEN_ID}>
						<Text variant="body-small-reg">content</Text>
					</Screen>
				</BottomTabBarHeightContext.Provider>,
				systemBar,
			)

			const tabBarTop = getTabBarBottom(getInsets(systemBar)) + TAB_BAR_HEIGHT
			const { paddingBottom } = StyleSheet.flatten(
				screen.getByTestId(SCREEN_ID).props.style,
			)
			expect(paddingBottom - tabBarTop).toBe(24)
			expect(getTabBarSpace(getInsets(systemBar))).toBe(paddingBottom)
		},
	)

	it.each(SYSTEM_BARS)("should keep the tab bar off a system bar of %i", (systemBar) => {
		expect(getTabBarBottom(getInsets(systemBar)) - systemBar).toBeGreaterThanOrEqual(8)
	})

	it("should leave every margin inside the content when the screen scrolls", () => {
		renderWithSystemBar(
			<Screen scrollable>
				<Text variant="body-small-reg">content</Text>
			</Screen>,
			THREE_BUTTON_BAR,
		)

		const { style, contentContainerStyle } = screen.UNSAFE_getByType(ScrollView).props
		// No Android, o que fica no ScrollView sai do limite da rolagem e esconde o fim
		expect(
			Object.keys(StyleSheet.flatten(style)).filter((key) => key.includes("padding")),
		).toEqual([])
		expect(StyleSheet.flatten(contentContainerStyle)).toMatchObject({
			paddingTop: STATUS_BAR + 4,
			paddingBottom: THREE_BUTTON_BAR + 20,
		})
	})

	it("should show the toast above the system bar", async () => {
		render(<View />)

		await act(async () => Toast.show({ variant: "success", message: "saved" }))

		const toastStyle = screen
			.UNSAFE_getAllByType(View)
			.map((view) => StyleSheet.flatten(view.props.style))
			.find((style) => style?.zIndex === 9999)
		expect(toastStyle?.bottom).toBe(RENDER_SYSTEM_BAR + 20)
	})
})

const getInsets = (bottom: number): EdgeInsets => ({
	top: STATUS_BAR,
	bottom,
	left: 0,
	right: 0,
})

const renderWithSystemBar = (children: ReactElement, systemBar: number) =>
	render(
		<SafeAreaInsetsContext.Provider value={getInsets(systemBar)}>
			{children}
		</SafeAreaInsetsContext.Provider>,
	)
