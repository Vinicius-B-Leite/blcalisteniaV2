const SECONDS_IN_MINUTE = 60
const SECONDS_IN_HOUR = 60 * SECONDS_IN_MINUTE

const formatMinutes = (totalSeconds: number): string => {
	const safeSeconds = Math.max(totalSeconds, 0)
	const minutes = Math.floor(safeSeconds / SECONDS_IN_MINUTE)
	const seconds = safeSeconds % SECONDS_IN_MINUTE

	return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

const formatDuration = (totalSeconds: number): string => {
	if (totalSeconds < SECONDS_IN_HOUR) return formatMinutes(totalSeconds)

	const hours = Math.floor(totalSeconds / SECONDS_IN_HOUR)
	return `${hours}:${formatMinutes(totalSeconds % SECONDS_IN_HOUR)}`
}

export const timeUtils = {
	formatMinutes, // mm:ss
	formatDuration, // mm:ss e, a partir de uma hora, h:mm:ss
}
