import { createContext, PropsWithChildren, useMemo, useState } from "react"
import { useWindowDimensions } from "react-native"
import { dark, font, ThemeType } from "../tokens"

type ThemContext = {
	theme: ThemeType
	// Quanto os textos estão maiores que o normal: de 1, na fonte normal e nas menores, até o
	// limite padrão do app. Para as medidas que dependem de um texto
	fontScale: number
}
export const ThemeContext = createContext({} as ThemContext)

export const ThemeProvider = ({ children }: PropsWithChildren) => {
	const [theme, setTheme] = useState<ThemeType>(dark)
	const { fontScale: systemFontScale } = useWindowDimensions()
	const fontScale = Math.min(Math.max(systemFontScale, 1), font.maxScale.default)

	const value = useMemo(() => ({ theme, fontScale }), [theme, fontScale])

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
