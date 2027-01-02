module.exports = {
	preset: "jest-expo",
	setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
	// O padrão é uma pasta temporária, que o macOS apaga ao reiniciar
	cacheDirectory: "<rootDir>/node_modules/.cache/jest",
}
