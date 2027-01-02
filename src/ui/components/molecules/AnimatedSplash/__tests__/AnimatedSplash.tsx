import { useState } from "react"
import { AccessibilityInfo, Animated, View } from "react-native"
import * as SplashScreen from "expo-splash-screen"
import { act, fireEvent, render, screen, waitFor } from "@/tests"
import { AnimatedSplash } from ".."
import { ANIMATED_SPLASH_TEST_IDS } from "../constants"

jest.mock("expo-splash-screen", () => ({ hide: jest.fn() }))

const APP_ID = "app"

// Bem mais que a animação inteira, que leva 2,5 s
const ANIMATION_LIMIT_MS = 5000

describe("AnimatedSplash", () => {
	beforeEach(() => {
		jest.useFakeTimers()
		jest.clearAllMocks()
		jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false)
	})

	afterEach(() => {
		jest.restoreAllMocks()
		jest.useRealTimers()
	})

	it("should hide the native splash once, and only after being drawn", async () => {
		render(<AnimatedSplash isAppReady />)
		expect(SplashScreen.hide).not.toHaveBeenCalled()

		fireLayout()
		fireLayout()

		await expectSplashToLeave()
		expect(SplashScreen.hide).toHaveBeenCalledTimes(1)
	})

	it("should wait for the app after the animation, and then leave the screen", async () => {
		render(<LoadingApp />)

		fireLayout()

		// A primeira passa pela pull up, e a segunda daria tempo de a splash sair
		await act(() => jest.advanceTimersByTimeAsync(ANIMATION_LIMIT_MS))
		await act(() => jest.advanceTimersByTimeAsync(ANIMATION_LIMIT_MS))
		expect(screen.queryAllByTestId(ANIMATED_SPLASH_TEST_IDS.CONTAINER).length).toBe(1)

		fireEvent(screen.getByTestId(APP_ID), "layout")

		await expectSplashToLeave()
	})

	it("should skip the pull up when the user asked for reduced motion", async () => {
		jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true)
		const sequence = jest.spyOn(Animated, "sequence")
		render(<AnimatedSplash isAppReady />)

		fireLayout()

		await expectSplashToLeave()
		expect(sequence).not.toHaveBeenCalled()
	})

	it("should not get stuck when the reduced motion setting can't be read", async () => {
		jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockRejectedValue(
			new Error("unavailable"),
		)
		render(<AnimatedSplash isAppReady />)

		fireLayout()

		await expectSplashToLeave()
		expect(SplashScreen.hide).toHaveBeenCalledTimes(1)
	})
})

// O app termina de carregar quando recebe o layout
const LoadingApp = () => {
	const [isAppReady, setIsAppReady] = useState(false)

	return (
		<>
			<View testID={APP_ID} onLayout={() => setIsAppReady(true)} />
			<AnimatedSplash isAppReady={isAppReady} />
		</>
	)
}

const fireLayout = () =>
	fireEvent(screen.getByTestId(ANIMATED_SPLASH_TEST_IDS.CONTAINER), "layout")

const expectSplashToLeave = () =>
	waitFor(
		() =>
			expect(
				screen.queryAllByTestId(ANIMATED_SPLASH_TEST_IDS.CONTAINER).length,
			).toBe(0),
		{ timeout: ANIMATION_LIMIT_MS },
	)
