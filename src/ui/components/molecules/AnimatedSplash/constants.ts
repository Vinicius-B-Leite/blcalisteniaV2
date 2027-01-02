import { dark } from "@/themes"

const prefix = "animated-splash"

export const ANIMATED_SPLASH_TEST_IDS = {
	CONTAINER: `${prefix}-container`,
}

// Sempre o escuro: a splash nativa tem uma cor só (BACKGROUND_COLOR no app.config.ts), e esta
// começa igual a ela, antes de o tema salvo ser lido
export const SPLASH_THEME = dark

// Medidas em dp. O BL tem o mesmo tamanho da splash nativa (imageWidth no app.config.ts), para a
// troca de uma pela outra não aparecer
export const LOGO = { width: 152, height: 99.4 }

export const BAR = { width: 278, height: 15 }

// Do meio da tela até a barra
export const BAR_OFFSET = -127

export const HEAD_SIZE = 42

export const TORSO = { width: 80, height: 164 }

export const LIMB_THICKNESS = 16
