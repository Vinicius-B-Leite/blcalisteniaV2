import { useMemo } from "react"
import { Stack } from "expo-router"
import { ThemeProvider, useAppTheme } from "@/themes"
import {
	DarkTheme,
	DefaultTheme,
	Theme as NavigationTheme,
	ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { AuthProvider, useAuth } from "@/domains/Auth"
import { ReposProviders } from "src/infra/repos"
import {
	ImageStorageProvider,
	ImageStorageService,
	QueryCacheProvider,
	QueryCacheService,
} from "@/infra/services"
import * as SplashScreen from "expo-splash-screen"
import { useDatabaseSeed } from "@/infra/database"
import { AddWorkoutExerciseProvider } from "src/providers/addWorkoutExercise"
import { useFonts } from "expo-font"
import { Toast } from "@/components/core/Toast"
import { AnimatedSplash } from "@/components/molecules/AnimatedSplash"

// Quem esconde a splash nativa é a AnimatedSplash, quando já está desenhada
SplashScreen.preventAutoHideAsync()
// Sai de uma vez: no Android ela some aos poucos, e o BL parado ficaria por cima do animado
SplashScreen.setOptions({ duration: 0, fade: false })

if (__DEV__) {
	import("../../ReactotronConfig")
		.then(() => {
			console.tron("Reactotron Configured")
		})
		.catch((error: unknown) => {
			console.warn("Error loading Reactotron:", error)
		})
}

// Sem isso, a navegação usa o tema claro dela, e o fundo quase branco aparece atrás das telas
// durante as transições
const useNavigationTheme = (): NavigationTheme => {
	const { theme } = useAppTheme()
	const baseTheme = theme.mode === "dark" ? DarkTheme : DefaultTheme

	return useMemo(
		() => ({
			...baseTheme,
			colors: { ...baseTheme.colors, background: theme.surface.background },
		}),
		[baseTheme, theme],
	)
}

const Routes = () => {
	const navigationTheme = useNavigationTheme()
	const [loaded] = useFonts({
		"Inter-Black": require("../assets/fonts/inter/Inter_18pt-Black.ttf"),
		"Inter-BlackItalic": require("../assets/fonts/inter/Inter_18pt-BlackItalic.ttf"),
		"Inter-Bold": require("../assets/fonts/inter/Inter_18pt-Bold.ttf"),
		"Inter-BoldItalic": require("../assets/fonts/inter/Inter_18pt-BoldItalic.ttf"),
		"Inter-ExtraBold": require("../assets/fonts/inter/Inter_18pt-ExtraBold.ttf"),
		"Inter-ExtraBoldItalic": require("../assets/fonts/inter/Inter_18pt-ExtraBoldItalic.ttf"),
		"Inter-ExtraLight": require("../assets/fonts/inter/Inter_18pt-ExtraLight.ttf"),
		"Inter-ExtraLightItalic": require("../assets/fonts/inter/Inter_18pt-ExtraLightItalic.ttf"),
		"Inter-Italic": require("../assets/fonts/inter/Inter_18pt-Italic.ttf"),
		"Inter-Light": require("../assets/fonts/inter/Inter_18pt-Light.ttf"),
		"Inter-LightItalic": require("../assets/fonts/inter/Inter_18pt-LightItalic.ttf"),
		"Inter-Medium": require("../assets/fonts/inter/Inter_18pt-Medium.ttf"),
		"Inter-MediumItalic": require("../assets/fonts/inter/Inter_18pt-MediumItalic.ttf"),
		"Inter-Regular": require("../assets/fonts/inter/Inter_18pt-Regular.ttf"),
		"Inter-SemiBold": require("../assets/fonts/inter/Inter_18pt-SemiBold.ttf"),
		"Inter-SemiBoldItalic": require("../assets/fonts/inter/Inter_18pt-SemiBoldItalic.ttf"),
		"Inter-Thin": require("../assets/fonts/inter/Inter_18pt-Thin.ttf"),
		"Inter-ThinItalic": require("../assets/fonts/inter/Inter_18pt-ThinItalic.ttf"),
	})
	const { auth, isLoadingAuth } = useAuth()
	const { isSeeding } = useDatabaseSeed()

	const isLoading = isLoadingAuth || isSeeding

	return (
		<NavigationThemeProvider value={navigationTheme}>
			{!isLoading && (
				<Stack>
					<Stack.Screen name="index" options={{ headerShown: false }} />
					<Stack.Protected guard={!!auth?.id}>
						<Stack.Screen options={{ headerShown: false }} name="(application)" />
					</Stack.Protected>
				</Stack>
			)}
			<AnimatedSplash isAppReady={!isLoading && loaded} />
		</NavigationThemeProvider>
	)
}

const RootLayout = () => {
	return (
		<QueryCacheProvider value={QueryCacheService}>
			<ThemeProvider>
				<SafeAreaProvider>
					<ReposProviders>
						<ImageStorageProvider value={ImageStorageService}>
							<AuthProvider>
								<AddWorkoutExerciseProvider>
									<Routes />
									<Toast.Root />
								</AddWorkoutExerciseProvider>
							</AuthProvider>
						</ImageStorageProvider>
					</ReposProviders>
				</SafeAreaProvider>
			</ThemeProvider>
		</QueryCacheProvider>
	)
}

export default RootLayout
