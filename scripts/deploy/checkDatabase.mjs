import { readDatabaseVersion, readLatestMigration, stop } from "./utils.mjs"

/**
 * Para se este commit faria o WatermelonDB apagar os treinos salvos no celular. Ele apaga quando a versão
 * do banco no app é menor que a do celular, ou quando falta a migration para chegar nela
 */
export const checkDatabase = (baseRef, { canUpgrade }) => {
	const version = readDatabaseVersion("HEAD")
	const latestMigration = readLatestMigration("HEAD")
	const baseVersion = readDatabaseVersion(baseRef)

	if (!version || version !== latestMigration) {
		stop(
			`O schema.ts está na versão ${version}, e a última migration é a ${latestMigration}. As duas precisam ser iguais, ou o app apaga os treinos salvos no celular`
		)
	}
	if (baseVersion && version < baseVersion) {
		stop(
			`A versão do banco não pode voltar de ${baseVersion} para ${version}: o app apagaria os treinos salvos no celular. Para desfazer uma mudança no banco, crie uma migration nova`
		)
	}
	if (baseVersion && version > baseVersion && !canUpgrade) {
		stop(
			`Uma release não pode mudar o banco (de ${baseVersion} para ${version}): quem passasse para a próxima versão do app perderia os treinos salvos`
		)
	}
	console.log(`Banco ok: versão ${version}`)
}
