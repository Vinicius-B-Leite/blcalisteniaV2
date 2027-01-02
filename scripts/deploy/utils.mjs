import { execFileSync } from "node:child_process"
import { appendFileSync, readFileSync } from "node:fs"

export const PLATFORM = "android"

/** Tag que marca o último commit publicado em produção pela main */
export const LAST_DEPLOY = "refs/tags/production"

const CONFIG_FILE = "app.config.ts"
const DATABASE_FOLDER = "src/infra/database/watermelon"
const RUNNING_STATUSES = ["NEW", "IN_QUEUE", "IN_PROGRESS"]

export const run = (command, args) =>
	execFileSync(command, args, {
		encoding: "utf8",
		// O fingerprint completo passa de 1 MB, que é o limite padrão
		maxBuffer: 50 * 1024 * 1024,
		stdio: ["ignore", "pipe", "inherit"],
	})

export const runJson = (command, args) => JSON.parse(run(command, args))

export const succeeds = (command, args) => {
	try {
		execFileSync(command, args, { stdio: "ignore" })
		return true
	} catch {
		return false
	}
}

/** Para o workflow com uma mensagem que aparece no topo da execução */
export const stop = (message) => {
	console.log(`::error::${message}`)
	process.exit(1)
}

export const warn = (message) => console.log(`::warning::${message}`)

const parseApp = (source) => {
	const version = source.match(/^const VERSION = "(\d+\.\d+\.\d+)"/m)?.[1]
	const buildNumber = source.match(/^const BUILD_NUMBER = (\d+)/m)?.[1]
	if (!version || !buildNumber) {
		stop(`Não achei VERSION (x.y.z) e BUILD_NUMBER no ${CONFIG_FILE}`)
	}
	return { version, buildNumber: Number(buildNumber) }
}

export const readApp = () => parseApp(readFileSync(CONFIG_FILE, "utf8"))

/** Lê um arquivo de outra branch, tag ou commit. Devolve null se não achar */
export const readFileFrom = (ref, file) =>
	succeeds("git", ["cat-file", "-e", `${ref}:${file}`])
		? run("git", ["show", `${ref}:${file}`])
		: null

/** Lê a versão do app em outro ponto do git. Devolve null se ele ainda não tem o app.config.ts */
export const readAppFrom = (ref) => {
	const source = readFileFrom(ref, CONFIG_FILE)
	return source && parseApp(source)
}

/** Versão do banco em um ponto do git. Devolve null se não achar */
export const readDatabaseVersion = (ref) => {
	const source = readFileFrom(ref, `${DATABASE_FOLDER}/schema.ts`)
	return Number(source?.match(/^\s*version: (\d+)/m)?.[1]) || null
}

export const readLatestMigration = (ref) => {
	const source = readFileFrom(ref, `${DATABASE_FOLDER}/migrations.ts`) ?? ""
	const versions = [...source.matchAll(/^\s*toVersion: (\d+)/gm)]
	return Math.max(0, ...versions.map(([, version]) => Number(version)))
}

/** Negativo se `a` é mais antiga que `b`, zero se são iguais */
export const compareVersions = (a, b) =>
	a.localeCompare(b, "en", { numeric: true })

export const getVersionFilters = ({ version, buildNumber }) => [
	...["--app-version", version],
	...["--app-build-version", String(buildNumber)],
]

export const listBuilds = (profile, filters) => {
	const builds = runJson("eas", [
		...["build:list", "--json", "--non-interactive", "--limit", "50"],
		...["--platform", PLATFORM, "--build-profile", profile],
		...filters,
	])
	const finished = builds.filter(({ status }) => status === "FINISHED")
	return {
		isFinished: finished.length > 0,
		/** Commits das builds prontas, da mais nova para a mais antiga */
		commits: finished.map(({ gitCommitHash }) => gitCommitHash),
		isRunning: builds.some(({ status }) => RUNNING_STATUSES.includes(status)),
	}
}

/** Entrega os valores para os próximos passos do workflow */
export const setOutputs = (outputs) => {
	const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}`)
	console.log(lines.join("\n"))
	if (process.env.GITHUB_OUTPUT) {
		appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`)
	}
}
