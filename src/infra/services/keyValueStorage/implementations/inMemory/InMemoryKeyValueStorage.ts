import type { ITestableRepository } from "@/tests"
import { IKeyValueStorage } from "../../IKeyValueStorage"

const store = new Map<string, string>()

export const InMemoryKeyValueStorage: IKeyValueStorage &
	ITestableRepository<[key: string, value: string]> = {
	get: (key) => store.get(key),

	set: (key, value) => {
		store.set(key, value)
	},

	seed: async (data) => {
		data.forEach(([key, value]) => store.set(key, value))
	},

	clear: async () => {
		store.clear()
	},
}
