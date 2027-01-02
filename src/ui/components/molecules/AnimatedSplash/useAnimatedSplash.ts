import { useEffect, useMemo, useRef, useState } from "react"
import { AccessibilityInfo, useWindowDimensions } from "react-native"
import * as SplashScreen from "expo-splash-screen"
import {
	createExit,
	createPullUp,
	createSplashValues,
	getSplashStyles,
} from "./splashAnimation"

// playing: a pull up. waiting: o BL parado, até o app carregar. finished: a splash saiu da tela
type Step = "playing" | "waiting" | "finished"

export const useAnimatedSplash = (isAppReady: boolean) => {
	const [step, setStep] = useState<Step>("playing")
	const { height } = useWindowDimensions()
	const values = useRef(createSplashValues()).current
	const animatedStyles = useMemo(() => getSplashStyles(values, height), [values, height])
	const hasStarted = useRef(false)
	const isReduceMotionEnabled = useRef(false)

	const handleLayout = async () => {
		if (hasStarted.current) return
		hasStarted.current = true

		isReduceMotionEnabled.current =
			await AccessibilityInfo.isReduceMotionEnabled().catch(() => false)

		// A nativa só sai depois que o BL daqui já foi desenhado embaixo dela
		requestAnimationFrame(() => {
			SplashScreen.hide()
			if (isReduceMotionEnabled.current) {
				setStep("waiting")
				return
			}
			createPullUp(values).start(() => setStep("waiting"))
		})
	}

	useEffect(() => {
		if (step !== "waiting" || !isAppReady) return

		createExit(values, { hasZoom: !isReduceMotionEnabled.current }).start(() =>
			setStep("finished"),
		)
	}, [step, isAppReady, values])

	return {
		states: { isFinished: step === "finished", animatedStyles },
		actions: { handleLayout },
	}
}
