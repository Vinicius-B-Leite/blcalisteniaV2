import { getVersionFilters, listBuilds, readAppFrom, run, succeeds } from "./utils.mjs"

// Tag que o workflow move a cada update publicado pela main
const LAST_UPDATE = "refs/tags/production"

export const isAncestor = (ref, otherRef) =>
	succeeds("git", ["merge-base", "--is-ancestor", ref, otherRef])

const isBuildFinished = (tag) =>
	listBuilds("production", getVersionFilters(readAppFrom(tag))).isFinished

/**
 * Último commit da main que chegou em produção, ou null se ainda não houve nenhum.
 * O deploy não espera a build terminar, então a tag de uma build só conta se o EAS concluiu ela
 */
export const getLastDeploy = () => {
	const lastUpdate = succeeds("git", ["rev-parse", "--verify", LAST_UPDATE])
		? LAST_UPDATE
		: null
	const buildTags = run("git", [
		...["tag", "--list", "v*-build.*", "--sort=-version:refname"],
	])
	const newerBuild = buildTags
		.split("\n")
		.filter((tag) => tag && !(lastUpdate && isAncestor(tag, lastUpdate)))
		.find(isBuildFinished)
	const lastDeploy = newerBuild ?? lastUpdate

	return lastDeploy && run("git", ["rev-parse", `${lastDeploy}^{commit}`]).trim()
}
