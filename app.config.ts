import type { ExpoConfig } from "expo/config"

// Versão que o usuário vê. Suba a cada mudança nativa: um update só chega em apps com a mesma versão
const VERSION = "1.1.0"

// Número interno da loja, igual no Android e no iOS. Some 1 a cada build de produção, sem nunca voltar
const BUILD_NUMBER = 2

// Um app por ambiente. Com ids diferentes, os três ficam instalados lado a lado, cada um com os seus dados.
// Não mude um id depois de publicar: para o celular e para a loja, seria outro app
const APPS: Record<string, { name: string; idSuffix: string }> = {
	development: { name: "Local - BL Calistenia", idSuffix: ".dev" },
	preview: { name: "DEV - BL Calistenia", idSuffix: ".preview" },
	production: { name: "BL Calistenia", idSuffix: "" },
}

// Cada profile do eas.json escolhe o seu app pelo APP_VARIANT. Fora do EAS (yarn ios, yarn android), vale o local.
// O EAS_BUILD_PROFILE não serve: só existe no servidor, e a CLI também lê o nome e o id aqui
const VARIANT = process.env.APP_VARIANT ?? "development"
const app = APPS[VARIANT]

const APP_ID = `com.viniciusbl21.blcalistenia${app.idSuffix}`
const EAS_PROJECT_ID = "79c44fa8-3255-4a98-b3ce-12287e2e1ec5"
const ROUTER_ROOT = "./src/app"

// A mesma cor de fundo do app (surface.background), para a abertura não piscar em outra cor
const BACKGROUND_COLOR = "#262626"

const config: ExpoConfig = {
	name: app.name,
	slug: "blcalistenia",
	version: VERSION,
	scheme: `com.blcalistenia${app.idSuffix}`,
	orientation: "portrait",
	icon: "./assets/icon.png",
	// Deixa o app ler o tema do celular, usado na primeira abertura. Com "light", o iOS sempre responde claro
	userInterfaceStyle: "automatic",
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
		// O link do QR code do yarn start. Só no app de desenvolvimento, ou o celular poderia abrir outro dos três
		["expo-dev-client", { addGeneratedScheme: VARIANT === "development" }],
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
