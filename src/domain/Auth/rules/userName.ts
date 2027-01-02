import { AuthModel } from "../AuthModel"

// O nome é obrigatório no banco. Quem entra como visitante fica com este até informar o seu
export const GUEST_NAME = "Visitante"

type UserName = Pick<AuthModel, "name">

export const getInformedName = ({ name }: UserName): string | null =>
	name === GUEST_NAME ? null : name

export const getFirstName = (user: UserName): string | null =>
	getInformedName(user)?.split(" ")[0] ?? null

/** Duas iniciais: a do primeiro e a do último nome, ou as duas primeiras letras de um nome só */
export const getInitials = (user: UserName): string | null => {
	// Cada nome vira a lista das suas letras: hífen e apóstrofo não são iniciais
	const names = (getInformedName(user) ?? "")
		.split(" ")
		.map((name) => name.match(/\p{L}\p{M}*/gu) ?? [])
		.filter((letters) => letters.length > 0)
	if (names.length === 0) return null

	const firstName = names[0]
	const lastName = names[names.length - 1]
	const initials =
		names.length > 1 ? [firstName[0], lastName[0]] : firstName.slice(0, 2)

	return initials.join("").toUpperCase()
}
