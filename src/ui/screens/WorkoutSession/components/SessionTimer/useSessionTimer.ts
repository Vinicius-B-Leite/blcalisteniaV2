import { useEffect, useState } from "react"
import { timeUtils } from "@/utils"

// Pela diferença entre as horas, e não somando ticks: em segundo plano o
// contador do JS para, mas o treino continua.
const getElapsedSeconds = (startDate: Date) =>
	Math.max(Math.floor((Date.now() - startDate.getTime()) / 1000), 0)

export const useSessionTimer = (startDate: Date) => {
	const [elapsedSeconds, setElapsedSeconds] = useState(() =>
		getElapsedSeconds(startDate),
	)

	useEffect(() => {
		const interval = setInterval(() => {
			setElapsedSeconds(getElapsedSeconds(startDate))
		}, 1000)
		return () => clearInterval(interval)
	}, [startDate])

	return { elapsedTime: timeUtils.formatDuration(elapsedSeconds) }
}
