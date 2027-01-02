import type { ExpoConfig } from "expo/config"

// Versão que o usuário vê. Suba a cada mudança nativa: um update só chega em apps com a mesma versão
const VERSION = "1.0.0"

// Número interno da loja, igual no Android e no iOS. Some 1 a cada build de produção, sem nunca voltar
const BUILD_NUMBER = 1

// Nome que aparece no celular. Cada profile do eas.json escolhe o seu pelo APP_VARIANT.
// O EAS_BUILD_PROFILE não serve: só existe no servidor, e a CLI também lê o nome aqui para achar o projeto do iOS
const APP_NAMES: Record<string, string> = {
	development: "Local - BL Calistenia",
	preview: "DEV - BL Calistenia",
	production: "BL Calistenia",
}

const APP_ID = "com.viniciusbl21.blcalistenia"
const EAS_PROJECT_ID = "79c44fa8-3255-4a98-b3ce-12287e2e1ec5"
const ROUTER_ROOT = "./src/app"

// A mesma cor de fundo do app (surface.background), para a abertura não piscar em outra cor
const BACKGROUND_COLOR = "#262626"

const config: ExpoConfig = {
	// Fora do EAS (yarn ios, yarn android) não há profile, então vale o nome local
	name: APP_NAMES[process.env.APP_VARIANT ?? "development"],
	slug: "blcalistenia",
	version: VERSION,
	scheme: "com.blcalistenia",
	orientation: "portrait",
	icon: "./assets/icon.png",
	userInterfaceStyle: "light",
	newArchEnabled: true,
	experiments: {
		typedRoutes: true,
	},
	ios: {
		bundleIdentifier: APP_ID,
		buildNumber: String(BUILD_NUMBER),
		supportsTablet: true,
		requireFullScreen: true,
		infoPlist: {
			"UISupportedInterfaceOrientations~ipad": [
				"UIInterfaceOrientationPortrait",
				"UIInterfaceOrientationPortraitUpsideDown",
			],
		},
	},
	android: {
		package: APP_ID,
		versionCode: BUILD_NUMBER,
		adaptiveIcon: {
			foregroundImage: "./assets/adaptive-icon.png",
			// Usada quando o celular pinta os ícones com a cor do tema (Android 13+)
			monochromeImage: "./assets/adaptive-icon.png",
			backgroundColor: BACKGROUND_COLOR,
		},
		edgeToEdgeEnabled: true,
	},
	web: {
		favicon: "./assets/favicon.png",
		bundler: "metro",
	},
	plugins: [
		["expo-font"],
		["expo-router", { root: ROUTER_ROOT }],
		[
			"expo-splash-screen",
			{
				image: "./assets/splash-icon.png",
				// O BL da AnimatedSplash tem este mesmo tamanho: se mudar aqui, mude o LOGO dela
				imageWidth: 200,
				backgroundColor: BACKGROUND_COLOR,
			},
		],
		"./src/configs/plugins/watermelonDb",
		[
			"expo-image-picker",
			{
				photosPermission:
					"O app acessa suas fotos para permitir que você adicione imagens.",
				colors: { cropToolbarColor: "#000000" },
				dark: {
					colors: { cropToolbarColor: "#000000" },
				},
			},
		],
		[
			"expo-file-system",
			{
				supportsOpeningDocumentsInPlace: true,
				enableFileSharing: true,
			},
		],
	],
	extra: {
		router: { root: ROUTER_ROOT },
		eas: { projectId: EAS_PROJECT_ID },
	},
	runtimeVersion: {
		policy: "appVersion",
	},
	updates: {
		url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
	},
}

export default config
