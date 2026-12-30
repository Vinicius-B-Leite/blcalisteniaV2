import { useCallback, useEffect, useRef, useState } from "react"

const formatRestTime = (totalSeconds: number) => {
	const safeSeconds = Math.max(totalSeconds, 0)
	const minutes = Math.floor(safeSeconds / 60)
	const seconds = safeSeconds % 60

	return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export const useRestTimer = (onFinish: () => void) => {
	const [restSecondsLeft, setRestSecondsLeft] = useState(0)
	const [isResting, setIsResting] = useState(false)
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
	const onFinishRef = useRef(onFinish)
	onFinishRef.current = onFinish

	const clearTimer = useCallback(() => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
	}, [])

	useEffect(() => clearTimer, [clearTimer])

	const stop = useCallback(() => {
		clearTimer()
		setIsResting(false)
		setRestSecondsLeft(0)
	}, [clearTimer])

	const start = useCallback(
		(seconds: number) => {
			clearTimer()
			setRestSecondsLeft(seconds)
			setIsResting(true)
			intervalRef.current = setInterval(() => {
				setRestSecondsLeft((prev) => prev - 1)
			}, 1000)
		},
		[clearTimer],
	)

	const addSeconds = useCallback((seconds: number) => {
		setRestSecondsLeft((prev) => prev + seconds)
	}, [])

	useEffect(() => {
		if (isResting && restSecondsLeft <= 0) {
			stop()
			onFinishRef.current()
		}
	}, [isResting, restSecondsLeft, stop])

	return {
		restSecondsLeft,
		restTime: formatRestTime(restSecondsLeft),
		isResting,
		start,
		stop,
		addSeconds,
	}
}
