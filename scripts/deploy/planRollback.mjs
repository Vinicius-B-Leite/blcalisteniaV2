// Decide para onde o Rollback Prod volta: o update anterior ou, se não houver, o JavaScript que veio na build
import { getLastDeploy } from "./lastDeploy.mjs"
import {
	listBuilds,
	readApp,
	readAppFrom,
	readDatabaseVersion,
	runJson,
	setOutputs,
	stop,
} from "./utils.mjs"

const PAGE_SIZE = 50
const FIX_FORWARD = "Mande a correção em um PR novo e rode o Deploy to Prod"

// Mensagem que a CLI do EAS sugere ao republicar. Ela diz de qual update veio a cópia
const COPY_OF = /- group: ([\w-]+)" \(/

const branch = process.env.GITHUB_REF_NAME
const isMain = branch === "main"
const lastDeploy = isMain ? getLastDeploy() : "HEAD"

if (!lastDeploy) {
	stop("A main ainda não publicou nada em produção")
}

// A main pode já estar na próxima versão, ainda sem deploy ou com a build rodando
const app = isMain ? readAppFrom(lastDeploy) : readApp()

if (!isMain && branch !== `release/v${app.version}`) {
	stop(`O rollback só roda na main ou em uma release/v*, e aqui a branch é ${branch}`)
}

/** Updates desta versão, do mais novo para o mais antigo */
const listUpdates = (offset = 0) => {
	const { currentPage } = runJson("eas", [
		...["update:list", "--json", "--non-interactive"],
		...["--branch", "production"],
		...["--limit", String(PAGE_SIZE), "--offset", String(offset)],
	])
	const updates = currentPage.filter(
		({ runtimeVersion }) => runtimeVersion === app.version
	)
	return currentPage.length < PAGE_SIZE
		? updates
		: [...updates, ...listUpdates(offset + PAGE_SIZE)]
}

const updates = listUpdates()

/** O update que os usuários recebiam naquele ponto da lista. Uma cópia de rollback vale pelo original */
const getLiveUpdate = (index) => {
	const update = updates[index]
	if (!update || update.isRollBackToEmbedded) return null

	const originalGroup = update.message.match(COPY_OF)?.[1]
	if (!originalGroup) return update

	return getLiveUpdate(updates.findIndex(({ group }) => group === originalGroup))
}

const readCommit = (commit) => {
	const databaseVersion = readDatabaseVersion(commit)
	if (!databaseVersion) {
		stop(`Não achei no git o commit ${commit}, então não dá para conferir o banco`)
	}
	return { commit, databaseVersion, app: readAppFrom(commit) }
}

const readUpdate = ({ group }) => {
	const [{ gitCommitHash }] = runJson("eas", ["update:view", group, "--json"])
	return readCommit(gitCommitHash)
}

const liveUpdate = getLiveUpdate(0)

if (!liveUpdate) {
	stop(
		`A ${app.version} não tem update para desfazer: os usuários já estão com o JavaScript da build. ${FIX_FORWARD}`
	)
}

const previousUpdate = getLiveUpdate(updates.indexOf(liveUpdate) + 1)
const live = readUpdate(liveUpdate)

if (live.app.buildNumber !== app.buildNumber) {
	stop(
		`A última publicação da ${app.version} foi a build (${app.buildNumber}), e uma build não pode ser desfeita. ${FIX_FORWARD}`
	)
}

const targets = previousUpdate
	? [readUpdate(previousUpdate)]
	: listBuilds("production", ["--app-version", app.version]).commits.map(
			readCommit
		)

if (targets.length === 0) {
	stop(`Não achei a build da ${app.version} no EAS`)
}

// O WatermelonDB apaga tudo quando a versão do banco no app é menor que a do celular
if (
	targets.some(({ databaseVersion }) => databaseVersion < live.databaseVersion)
) {
	stop(
		`O último update mudou o banco do app, e voltar apagaria os treinos salvos no celular dos usuários. ${FIX_FORWARD}`
	)
}

if (previousUpdate && targets[0].app.buildNumber !== live.app.buildNumber) {
	stop(
		`O update anterior é de antes da build ${app.version} (${live.app.buildNumber}), e voltar para ele poderia quebrar o app dela. ${FIX_FORWARD}`
	)
}

setOutputs({
	version: app.version,
	// Vazio quando é para voltar ao JavaScript da build
	group: previousUpdate?.group ?? "",
	commit: targets[0].commit,
})
