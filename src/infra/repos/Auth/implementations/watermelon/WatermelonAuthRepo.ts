import { IAuthRepo } from "@/domains/Auth"
import { database } from "src/infra/database"
import UsersModel from "src/infra/database/watermelon/models/UsersModel"
import { authAdapters } from "../../AuthAdapters"

export const WatermelonAuthRepo: IAuthRepo = {
	signInAnonymous: async (params) => {
		try {
			let createdUser: UsersModel | null = null
			await database.write(async () => {
				createdUser = await database.get<UsersModel>("users").create((user) => {
					user.name = params.name
				})
			})

			return authAdapters.toDomain(createdUser!)
		} catch (error) {
			throw new Error("Error signing in: " + error)
		}
	},
	getCurrentUser: async () => {
		try {
			const [user] = await database.get<UsersModel>("users").query().fetch()

			return user ? authAdapters.toDomain(user) : null
		} catch (error) {
			throw new Error("Error fetching current user: " + error)
		}
	},
	updateName: async ({ id, name }) => {
		try {
			const updatedUser = await database.write(async () => {
				const user = await database.get<UsersModel>("users").find(id)

				return user.update((record) => {
					record.name = name
				})
			})

			return authAdapters.toDomain(updatedUser)
		} catch (error) {
			throw new Error("Error updating name: " + error)
		}
	},
	logout: async () => {
		try {
			// Pelo database, e não pelo adapter: limpa também os registros que ficam em memória
			await database.write(() => database.unsafeResetDatabase())
		} catch (error) {
			throw new Error("Error logging out: " + error)
		}
	},
}
