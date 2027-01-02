import { useRef, useState } from "react"
import { AccessibilityInfo, Animated, Easing, LayoutChangeEvent } from "react-native"
import { getDoneExercises, WorkoutSessionModel } from "@/domains/WorkoutSession"
import { timeUtils, workoutBannerUtils } from "@/utils"

const TOGGLE_DURATION_MS = 250

export const useSessionCard = (session: WorkoutSessionModel) => {
	const [isOpen, setIsOpen] = useState(true)
	const [hasImageFailed, setHasImageFailed] = useState(false)
	// Falta só até a primeira medida: enquanto isso, a lista ocupa a altura dela
	const [listHeight, setListHeight] = useState<number>()
	const openProgress = useRef(new Animated.Value(1)).current

	const totalCount = session.exercises.length
	const doneCount = getDoneExercises(session).length
	const isComplete = doneCount === totalCount
	const duration = timeUtils.formatElapsedTime(session.startDate, session.endDate)

	// A contagem só vira fração quando faltou exercício
	const getExercisesLabel = (separator: string) => {
		const count = isComplete ? totalCount : `${doneCount}${separator}${totalCount}`
		return `${count} ${totalCount === 1 ? "exercício" : "exercícios"}`
	}

	const handleToggle = async () => {
		const willOpen = !isOpen
		setIsOpen(willOpen)

		const isReduceMotionEnabled = await AccessibilityInfo.isReduceMotionEnabled()
		Animated.timing(openProgress, {
			toValue: willOpen ? 1 : 0,
			duration: isReduceMotionEnabled ? 0 : TOGGLE_DURATION_MS,
			easing: Easing.inOut(Easing.ease),
			useNativeDriver: false, // a altura empurra os cards de baixo
		}).start()
	}

	const handleListLayout = ({ nativeEvent }: LayoutChangeEvent) => {
		setListHeight(nativeEvent.layout.height)
	}

	return {
		states: {
			isOpen,
			isListMeasured: listHeight !== undefined,
			// O arquivo da foto pode não existir mais
			image: workoutBannerUtils.resolveWorkoutBanner(
				hasImageFailed ? undefined : (session.workoutImageUrl ?? undefined),
			),
			summary: `${getExercisesLabel("/")} • ${duration}`,
			// A fração seria lida como "um terço"
			accessibilityLabel: [
				session.workoutTitle,
				getExercisesLabel(" de "),
				duration,
			].join(", "),
			listStyle: {
				opacity: openProgress,
				height:
					listHeight === undefined
						? undefined
						: openProgress.interpolate({
								inputRange: [0, 1],
								outputRange: [0, listHeight],
							}),
			},
			// A seta do app aponta para a esquerda: gira para cima aberto e para baixo fechado
			iconStyle: {
				transform: [
					{
						rotate: openProgress.interpolate({
							inputRange: [0, 1],
							outputRange: ["-90deg", "90deg"],
						}),
					},
				],
			},
		},
		actions: {
			handleToggle,
			handleListLayout,
			handleImageError: () => setHasImageFailed(true),
		},
	}
}
