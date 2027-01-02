import { Appearance } from "react-native"
import { KeyValueStorageService } from "@/infra/services/keyValueStorage"
import { ThemeMode } from "../types"

// Fora do WatermelonDB: sair da conta apaga o banco inteiro, e o tema é do celular, não do usuário
const THEME_MODE_KEY = "theme-mode"

export const saveThemeMode = (mode: ThemeMode) => {
	KeyValueStorageService.set(THEME_MODE_KEY, mode)
}

export const getInitialThemeMode = (): ThemeMode => {
	const savedMode = KeyValueStorageService.get(THEME_MODE_KEY)
	if (savedMode === "light" || savedMode === "dark") return savedMode

	// Só na primeira abertura vale o tema do celular. Ele já fica salvo, para uma mudança nas
	// configurações do celular nunca trocar o tema do app
	const deviceMode = Appearance.getColorScheme() === "light" ? "light" : "dark"
	saveThemeMode(deviceMode)
	return deviceMode
}
