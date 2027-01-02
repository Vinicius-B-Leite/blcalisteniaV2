// Roda no CI de cada PR: compara a versão do app e a do banco com as da branch de destino.
// Uso: node scripts/deploy/checkVersion.mjs <branch de destino> <ref dela no git>
import { checkDatabase } from "./checkDatabase.mjs"
import { compareVersions, readApp, readAppFrom, stop } from "./utils.mjs"

const [baseBranch, baseRef] = process.argv.slice(2)
const isRelease = baseBranch.startsWith("release/")

checkDatabase(baseRef, { canUpgrade: !isRelease })

const app = readApp()
const base = readAppFrom(baseRef)

if (!base) {
	console.log(`A ${baseBranch} ainda não tem versão para comparar`)
	process.exit(0)
}

const difference = compareVersions(app.version, base.version)
const isSameBuild = difference === 0 && app.buildNumber === base.buildNumber

if (isRelease && !isSameBuild) {
	stop("Uma release só recebe correções: não mude a VERSION nem o BUILD_NUMBER")
}
if (difference < 0) {
	stop(
		`A VERSION não pode voltar de ${base.version} para ${app.version}. Para desfazer uma versão, lance outra maior`
	)
}
if (difference > 0 && app.buildNumber <= base.buildNumber) {
	stop(
		`A VERSION subiu, então suba também o BUILD_NUMBER: precisa ser maior que ${base.buildNumber}`
	)
}
if (app.buildNumber < base.buildNumber) {
	stop(
		`O BUILD_NUMBER não pode voltar de ${base.buildNumber} para ${app.buildNumber}`
	)
}

console.log(`Versão ok: ${app.version} (${app.buildNumber})`)
