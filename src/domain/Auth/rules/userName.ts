import { AuthModel } from "../AuthModel"

// O nome é obrigatório no banco. Quem entra como visitante fica com este até informar o seu
export const GUEST_NAME = "Visitante"

type UserName = Pick<AuthModel, "name">

export const getInformedName = ({ name }: UserName): string | null =>
	name === GUEST_NAME ? null : name

export const getFirstName = (user: UserName): string | null =>
	getInformedName(user)?.split(" ")[0] ?? null
