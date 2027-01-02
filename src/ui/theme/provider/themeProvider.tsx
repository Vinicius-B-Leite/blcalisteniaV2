import { createContext, PropsWithChildren, useMemo, useState } from "react"
import { useWindowDimensions } from "react-native"
import { dark, font, light, ThemeMode, ThemeType } from "../tokens"
import { getInitialThemeMode, saveThemeMode } from "../utils/savedThemeMode"

type ThemContext = {
	theme: ThemeType
	// Quanto os textos estão maiores que o normal: de 1, na fonte normal e nas menores, até o
	// limite padrão do app. Para as medidas que dependem de um texto
	fontScale: number
	changeThemeMode(mode: ThemeMode): void
}
export const ThemeContext = createContext({} as ThemContext)

const themes: Record<ThemeMode, ThemeType> = { light, dark }

export const ThemeProvider = ({ children }: PropsWithChildren) => {
	const [mode, setMode] = useState(getInitialThemeMode)
	const { fontScale: systemFontScale } = useWindowDimensions()
	const fontScale = Math.min(Math.max(systemFontScale, 1), font.maxScale)

	const value = useMemo(
		() => ({
			theme: themes[mode],
			fontScale,
			changeThemeMode: (newMode: ThemeMode) => {
				setMode(newMode)
				saveThemeMode(newMode)
			},
		}),
		[mode, fontScale],
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
