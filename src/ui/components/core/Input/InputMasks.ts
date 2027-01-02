// Direto do arquivo: "@/utils" importa os componentes core e faria um ciclo
import { timeUtils } from "../../../../utils/time"
import { Input } from "./InputTypes"

export const INPUT_MASKS = { MINUTES_SECONDS: "mm:ss", PERSON_NAME: "name" } as const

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

const PERSON_NAME_MAX_LENGTH = 50

// Letras de qualquer idioma, espaço, hífen e apóstrofo, que o teclado do iPhone digita curvo.
// O acento (\p{M}) pode chegar separado, e só vale depois de uma letra: alguns emojis deixam
// para trás um caractere invisível desse mesmo tipo
const PERSON_NAME_PARTS = /\p{L}\p{M}*|[ '’-]/gu

const formatPersonName = (text: string): string =>
	(text.match(PERSON_NAME_PARTS) ?? []).join("").slice(0, PERSON_NAME_MAX_LENGTH)

export const inputMasks: Record<Input.Mask, Input.MaskRule> = {
	[INPUT_MASKS.MINUTES_SECONDS]: {
		format: formatMinutesSeconds,
		normalize: normalizeMinutesSeconds,
	},
	[INPUT_MASKS.PERSON_NAME]: {
		format: formatPersonName,
		normalize: (text) => text.trim(),
	},
}
