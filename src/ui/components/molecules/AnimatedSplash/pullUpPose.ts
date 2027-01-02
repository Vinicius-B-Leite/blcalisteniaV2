import { Animated } from "react-native"
import { LIMB_THICKNESS } from "./constants"

type Point = { x: number; y: number }

type Limb = { from: Point; to: Point; length: number }

// O braço direito, com a origem no meio da barra. O esquerdo é o mesmo, espelhado
const HAND: Point = { x: 65, y: 7 }
const SHOULDER_X = 33
const HANGING_SHOULDER_Y = 101
const TOP_SHOULDER_Y = 13
const UPPER_ARM = 49
const FOREARM = 52

// O interpolate só anda em linha reta. Com 10 trechos, a curva do braço fica suave
const PULL_STEPS = Array.from({ length: 11 }, (_, index) => index / 10)

const getShoulder = (pull: number): Point => ({
	x: SHOULDER_X,
	y: HANGING_SHOULDER_Y + (TOP_SHOULDER_Y - HANGING_SHOULDER_Y) * pull,
})

// A mão não sai da barra e o ombro sobe: o cotovelo é o ponto que respeita o tamanho do braço e do
// antebraço, sempre dobrado para fora
const getElbow = (shoulder: Point): Point => {
	const dx = HAND.x - shoulder.x
	const dy = HAND.y - shoulder.y
	const distance = Math.min(Math.hypot(dx, dy), UPPER_ARM + FOREARM)
	const along = (UPPER_ARM ** 2 - FOREARM ** 2 + distance ** 2) / (2 * distance)
	const bend = Math.sqrt(Math.max(0, UPPER_ARM ** 2 - along ** 2))

	return {
		x: shoulder.x + (dx * along - dy * bend) / distance,
		y: shoulder.y + (dy * along + dx * bend) / distance,
	}
}

const getUpperArm = (pull: number): Limb => {
	const shoulder = getShoulder(pull)
	return { from: shoulder, to: getElbow(shoulder), length: UPPER_ARM }
}

const getForearm = (pull: number): Limb => ({
	from: getElbow(getShoulder(pull)),
	to: HAND,
	length: FOREARM,
})

const getLimbStyle = (pull: Animated.Value, getLimb: (pull: number) => Limb) => {
	const limbs = PULL_STEPS.map(getLimb)
	const width = limbs[0].length + LIMB_THICKNESS

	return {
		width,
		transform: [
			{
				translateX: pull.interpolate({
					inputRange: PULL_STEPS,
					outputRange: limbs.map(({ from, to }) => (from.x + to.x - width) / 2),
				}),
			},
			{
				translateY: pull.interpolate({
					inputRange: PULL_STEPS,
					outputRange: limbs.map(
						({ from, to }) => (from.y + to.y - LIMB_THICKNESS) / 2,
					),
				}),
			},
			{
				rotate: pull.interpolate({
					inputRange: PULL_STEPS,
					outputRange: limbs.map(
						({ from, to }) => `${Math.atan2(to.y - from.y, to.x - from.x)}rad`,
					),
				}),
			},
		],
	}
}

// pull vai de 0, pendurado, a 1, com o queixo acima da barra
export const getPullUpStyles = (pull: Animated.Value) => ({
	body: {
		transform: [
			{
				translateY: pull.interpolate({
					inputRange: [0, 1],
					outputRange: [HANGING_SHOULDER_Y, TOP_SHOULDER_Y],
				}),
			},
		],
	},
	upperArm: getLimbStyle(pull, getUpperArm),
	forearm: getLimbStyle(pull, getForearm),
})
