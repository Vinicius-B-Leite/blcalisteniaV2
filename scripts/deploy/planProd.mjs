// Decide o que o Deploy to Prod faz: "build" ou "update", e se é hora de criar a release da versão anterior
import { checkDatabase } from "./checkDatabase.mjs"
import { chooseAction } from "./chooseAction.mjs"
import { getLastDeploy, isAncestor } from "./lastDeploy.mjs"
import {
	compareVersions,
	readApp,
	readAppFrom,
	run,
	setOutputs,
	stop,
	succeeds,
} from "./utils.mjs"

const branch = process.env.GITHUB_REF_NAME
const isMain = branch === "main"
const app = readApp()
const lastDeploy = isMain ? getLastDeploy() : null

if (isMain) {
	if (lastDeploy && !isAncestor(lastDeploy, "HEAD")) {
		stop("Este commit é mais antigo que o último deploy. Rode de novo na main")
	}
	checkDatabase(lastDeploy, { canUpgrade: true })
} else {
	if (branch !== `release/v${app.version}`) {
		stop(
			`Só a main e a release/v* publicam em produção, e o nome da release precisa bater com a VERSION. Aqui a branch é ${branch} e a VERSION é ${app.version}`
		)
	}
	const main = readAppFrom("refs/remotes/origin/main")
	if (!main || compareVersions(app.version, main.version) >= 0) {
		stop(`A ${app.version} ainda é a versão da main. Publique a partir da main`)
	}
	// O ponto da main em que a release nasceu
	const origin = run("git", ["merge-base", "refs/remotes/origin/main", "HEAD"])
	checkDatabase(origin.trim(), { canUpgrade: false })
}

const action = chooseAction("production", app)

if (action === "build" && !isMain) {
	stop(
		`Não existe build da ${app.version} (${app.buildNumber}), e uma release antiga só recebe updates`
	)
}

const published = lastDeploy && readAppFrom(lastDeploy)
const previousRelease = `release/v${published?.version}`
const needsRelease =
	published &&
	published.version !== app.version &&
	!succeeds("git", [
		...["rev-parse", "--verify", `refs/remotes/origin/${previousRelease}`],
	])

setOutputs({
	action,
	tag: `v${app.version}-build.${app.buildNumber}`,
	// Vazio quando a versão é a mesma, ou quando a release já existe
	new_release: needsRelease ? previousRelease : "",
	release_commit: needsRelease ? lastDeploy : "",
})
