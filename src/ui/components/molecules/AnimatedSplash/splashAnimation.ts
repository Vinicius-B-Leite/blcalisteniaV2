import { Animated, Easing } from "react-native"
import { getPullUpStyles } from "./pullUpPose"

const EXIT_DURATION_MS = 230

const easeInOut = Easing.inOut(Easing.cubic)

const animate = (
	value: Animated.Value,
	toValue: number,
	duration: number,
	easing = easeInOut,
) => Animated.timing(value, { toValue, duration, easing, useNativeDriver: true })

export const createSplashValues = () => ({
	logo: new Animated.Value(1),
	bar: new Animated.Value(0),
	person: new Animated.Value(0),
	pull: new Animated.Value(0),
	scene: new Animated.Value(1),
	exitFade: new Animated.Value(0),
	exitZoom: new Animated.Value(0),
})

type SplashValues = ReturnType<typeof createSplashValues>

export const createPullUp = ({ logo, bar, person, pull, scene }: SplashValues) =>
	Animated.sequence([
		// O BL dá lugar à pessoa pendurada na barra
		Animated.parallel([
			animate(logo, 0, 190),
			animate(bar, 1, 300, Easing.out(Easing.exp)),
			Animated.sequence([Animated.delay(200), animate(person, 1, 160)]),
		]),
		Animated.delay(100),
		animate(pull, 1, 340),
		Animated.delay(100),
		animate(pull, 0, 300),
		Animated.delay(60),
		animate(pull, 1, 340),
		Animated.delay(60),
		// No alto da segunda repetição, a pessoa vira o BL
		Animated.parallel([
			animate(scene, 0, 200),
			Animated.sequence([
				Animated.delay(40),
				animate(logo, 1, 360, Easing.out(Easing.back(3))),
			]),
		]),
		Animated.delay(160),
	])

export const createExit = (
	{ exitFade, exitZoom }: SplashValues,
	{ hasZoom }: { hasZoom: boolean },
) =>
	Animated.parallel([
		animate(exitFade, 1, EXIT_DURATION_MS),
		...(hasZoom ? [animate(exitZoom, 1, EXIT_DURATION_MS)] : []),
	])

// extrapolate: o BL passa um pouco do tamanho e volta, mas a opacidade para em 1
const interpolate = (
	value: Animated.Value,
	outputRange: [number, number],
	extrapolate?: "clamp",
) => value.interpolate({ inputRange: [0, 1], outputRange, extrapolate })

export const getSplashStyles = (values: SplashValues, windowHeight: number) => ({
	container: {
		opacity: interpolate(values.exitFade, [1, 0]),
		transform: [{ scale: interpolate(values.exitZoom, [1, 1.25]) }],
	},
	logo: {
		opacity: interpolate(values.logo, [0, 1], "clamp"),
		transform: [{ scale: interpolate(values.logo, [0.4, 1]) }],
	},
	scene: {
		opacity: values.scene,
		transform: [{ scale: interpolate(values.scene, [0.5, 1]) }],
	},
	bar: {
		transform: [{ translateY: interpolate(values.bar, [-windowHeight / 2, 0]) }],
	},
	person: { opacity: values.person },
	...getPullUpStyles(values.pull),
})
