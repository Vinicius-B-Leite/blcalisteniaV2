// Direto do arquivo: "@/utils" importa os componentes core e faria um ciclo
import { timeUtils } from "../../../../utils/time"
import { Input } from "./InputTypes"

export const INPUT_MASKS = { MINUTES_SECONDS: "mm:ss" } as const

const MINUTES_SECONDS_DIGITS = 4

// Os números entram pela direita: "130" vira "01:30"
const formatMinutesSeconds = (text: string): string => {
	const typed = text.replace(/\D/g, "")
	// "00" e "000" só aparecem ao apagar o que restava de "00:05": o campo volta a
	// ficar vazio. Um "0" sozinho foi digitado, e vale como zero
	if (/^(0{2,3})?$/.test(typed)) return ""

	const digits = typed
		.replace(/^0+/, "")
		.slice(0, MINUTES_SECONDS_DIGITS)
		.padStart(MINUTES_SECONDS_DIGITS, "0")
	return `${digits.slice(0, 2)}:${digits.slice(2)}`
}

// Os segundos acima de 59 viram minutos: "00:90" vira "01:30"
const normalizeMinutesSeconds = (text: string): string =>
	text ? timeUtils.formatMinutes(timeUtils.parseMinutes(text)) : text

export const inputMasks: Record<Input.Mask, Input.MaskRule> = {
	[INPUT_MASKS.MINUTES_SECONDS]: {
		format: formatMinutesSeconds,
		normalize: normalizeMinutesSeconds,
	},
}
