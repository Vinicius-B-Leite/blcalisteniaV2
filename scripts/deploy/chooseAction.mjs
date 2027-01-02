import {
	PLATFORM,
	getVersionFilters,
	listBuilds,
	runJson,
	stop,
	warn,
} from "./utils.mjs"

/** "update" se já existe build desta versão, ou "build". Para se o update fosse quebrar o app instalado */
export const chooseAction = (profile, app) => {
	const label = `${app.version} (${app.buildNumber})`
	const builds = listBuilds(profile, getVersionFilters(app))

	if (!builds.isFinished && builds.isRunning) {
		stop(`A build da ${label} ainda está rodando no EAS. Espere ela terminar`)
	}

	// Um update só troca o JavaScript. O fingerprint mostra se a parte nativa mudou
	const { hash } = runJson("eas", [
		...["fingerprint:generate", "--json", "--non-interactive"],
		...["--platform", PLATFORM, "--build-profile", profile],
	])
	const hasSameNative = (filters) =>
		listBuilds(profile, [...filters, "--fingerprint-hash", hash]).isFinished

	if (builds.isFinished) {
		if (!hasSameNative(getVersionFilters(app))) {
			stop(
				`A parte nativa mudou desde a build da ${label}, e um update quebraria o app. Suba a VERSION e o BUILD_NUMBER no app.config.ts`
			)
		}
		return "update"
	}

	// Só o BUILD_NUMBER subiu: as duas builds vão receber os mesmos updates
	const sameVersion = ["--app-version", app.version]
	if (listBuilds(profile, sameVersion).isFinished && !hasSameNative(sameVersion)) {
		warn(
			`A parte nativa mudou, mas a VERSION continua ${app.version}. Os próximos updates quebram o app de quem ficar na build anterior: se ela já está com usuários, suba a VERSION`
		)
	}
	return "build"
}
