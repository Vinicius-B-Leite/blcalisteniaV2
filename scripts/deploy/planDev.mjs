// Decide o que o Deploy to Dev faz: "build" ou "update"
import { chooseAction } from "./chooseAction.mjs"
import { readApp, setOutputs, stop } from "./utils.mjs"

const branch = process.env.GITHUB_REF_NAME

if (branch !== "develop") {
	stop(`O Deploy to Dev só publica a develop, e aqui a branch é ${branch}`)
}

setOutputs({ action: chooseAction("preview", readApp()) })
