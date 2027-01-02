import { IKeyValueStorage } from "../IKeyValueStorage"
// Direto do arquivo: o index de utils importa o Toast, que importa o tema, que usa este serviço
import { select } from "../../../../utils/select"

const KeyValueStorageService = select.env<IKeyValueStorage>({
	test: () => require("./inMemory/InMemoryKeyValueStorage").InMemoryKeyValueStorage,
	default: () => require("./mmkv/MMKVKeyValueStorage").MMKVKeyValueStorage,
})

export { KeyValueStorageService }
