import { useEffect, useRef } from "react"
import { Animated } from "react-native"
import { useAppTheme } from "@/themes"

export const useSetRowCheckButton = (isDone: boolean) => {
	const { theme } = useAppTheme()

	const progress = useRef(new Animated.Value(isDone ? 1 : 0)).current
	const checkScale = useRef(new Animated.Value(1)).current
	const wasDone = useRef(isDone)

	useEffect(() => {
		if (wasDone.current === isDone) return
		wasDone.current = isDone

		Animated.timing(progress, {
			toValue: isDone ? 1 : 0,
			duration: 250,
			useNativeDriver: false,
		}).start()

		if (!isDone) return

		checkScale.setValue(0)
		Animated.spring(checkScale, {
			toValue: 1,
			friction: 5,
			tension: 140,
			useNativeDriver: true,
		}).start()
	}, [isDone, progress, checkScale])

	const backgroundColor = progress.interpolate({
		inputRange: [0, 1],
		outputRange: [theme.surface.background, theme.surface.brand],
	})

	const borderColor = progress.interpolate({
		inputRange: [0, 1],
		outputRange: [theme.border.default, theme.surface.brand],
	})

	return {
		states: { backgroundColor, borderColor, checkScale },
	}
}
