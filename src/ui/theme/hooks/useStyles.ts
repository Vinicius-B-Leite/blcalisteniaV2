import { useMemo } from "react"
import { StyleSheet } from "react-native"
import { useAppTheme } from "./useAppTheme"

type AppTheme = ReturnType<typeof useAppTheme>

export function useStyles<T extends StyleSheet.NamedStyles<T>>(
	stylesFn: (theme: AppTheme["theme"], fontScale: AppTheme["fontScale"]) => T,
) {
	const { theme, fontScale } = useAppTheme()

	return useMemo(() => {
		return StyleSheet.create(stylesFn(theme, fontScale))
	}, [theme, fontScale, stylesFn])
}
