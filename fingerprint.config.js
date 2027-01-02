// O fingerprint resume a parte nativa do app. Se ele muda, um update não serve mais e é preciso uma build nova.
// Estes itens entram na conta por padrão, mas não mudam nada no app instalado.
// A versão fica de fora porque os scripts de deploy já a comparam
module.exports = {
	sourceSkips: ["ExpoConfigVersions", "PackageJsonScriptsAll", "GitIgnore"],
	ignorePaths: ["eas.json"],
}
