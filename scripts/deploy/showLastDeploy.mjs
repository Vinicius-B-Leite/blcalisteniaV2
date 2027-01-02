// Mostra o último commit da main que chegou em produção. Uso: node scripts/deploy/showLastDeploy.mjs
import { getLastDeploy } from "./lastDeploy.mjs"

const lastDeploy = getLastDeploy()

if (!lastDeploy) {
	console.error("A main ainda não publicou nada em produção")
	process.exit(1)
}

console.log(lastDeploy)
