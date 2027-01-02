import { AuthModel } from "./AuthModel"

export interface IAuthRepo {
	signInAnonymous(params: Pick<AuthModel, "name">): Promise<AuthModel>
	// null: ninguém entrou, como na primeira vez que o app abre. Não é um erro
	getCurrentUser(): Promise<AuthModel | null>
	updateName(params: Pick<AuthModel, "id" | "name">): Promise<AuthModel>
	// Apaga tudo o que está no banco, e não só o usuário
	logout(): Promise<void>
}
