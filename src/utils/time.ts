const SECONDS_IN_MINUTE = 60
const SECONDS_IN_HOUR = 60 * SECONDS_IN_MINUTE

const formatMinutes = (totalSeconds: number): string => {
	// Descansos antigos podem ter valor quebrado
	const safeSeconds = Math.max(Math.floor(totalSeconds), 0)
	const minutes = Math.floor(safeSeconds / SECONDS_IN_MINUTE)
	const seconds = safeSeconds % SECONDS_IN_MINUTE

	return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

const parseMinutes = (text: string): number => {
	const [minutes = 0, seconds = 0] = text.split(":").map(Number)
	return minutes * SECONDS_IN_MINUTE + seconds
}

const formatDuration = (totalSeconds: number): string => {
	if (totalSeconds < SECONDS_IN_HOUR) return formatMinutes(totalSeconds)

	const hours = Math.floor(totalSeconds / SECONDS_IN_HOUR)
	return `${hours}:${formatMinutes(totalSeconds % SECONDS_IN_HOUR)}`
}

const formatSeconds = (totalSeconds: number): string => {
	const safeSeconds = Math.max(Math.floor(totalSeconds), 0)
	const hours = Math.floor(safeSeconds / SECONDS_IN_HOUR)
	const minutes = Math.floor((safeSeconds % SECONDS_IN_HOUR) / SECONDS_IN_MINUTE)
	const seconds = safeSeconds % SECONDS_IN_MINUTE

	if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`
	if (minutes > 0) return seconds > 0 ? `${minutes}min ${seconds}s` : `${minutes}min`
	return `${seconds}s`
}

const formatElapsedTime = (startDate: Date, endDate: Date): string =>
	formatSeconds((endDate.getTime() - startDate.getTime()) / 1000)

export const timeUtils = {
	formatMinutes, // mm:ss
	parseMinutes, // de mm:ss para segundos
	formatDuration, // mm:ss e, a partir de uma hora, h:mm:ss
	formatSeconds, // 40s, 1min 10s e, a partir de uma hora, 1h 1min
	formatElapsedTime, // o mesmo formato, a partir de duas datas
}
