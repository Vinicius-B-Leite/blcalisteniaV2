import { useCallback, useEffect, useRef, useState } from "react"
import { RestTarget } from "../types"

const UNDO_WINDOW_MS = 5000

type SkippedRest = RestTarget & {
	secondsLeft: number
	skippedAt: number
}

// Pular o descanso pode ser um toque sem querer: guarda o descanso pulado por
// alguns segundos para poder desfazer.
export const useSkippedRest = () => {
	const [skippedRest, setSkippedRest] = useState<SkippedRest | null>(null)
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const clearUndoTimeout = useCallback(() => {
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current)
			timeoutRef.current = null
		}
	}, [])

	useEffect(() => clearUndoTimeout, [clearUndoTimeout])

	const forget = useCallback(() => {
		clearUndoTimeout()
		setSkippedRest(null)
	}, [clearUndoTimeout])

	const remember = useCallback(
		(rest: Omit<SkippedRest, "skippedAt">) => {
			clearUndoTimeout()
			setSkippedRest({ ...rest, skippedAt: Date.now() })
			timeoutRef.current = setTimeout(() => setSkippedRest(null), UNDO_WINDOW_MS)
		},
		[clearUndoTimeout],
	)

	return { skippedRest, remember, forget }
}
