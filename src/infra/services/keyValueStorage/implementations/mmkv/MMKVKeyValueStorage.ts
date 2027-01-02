import { MMKV } from "react-native-mmkv"
import { IKeyValueStorage } from "../../IKeyValueStorage"

const storage = new MMKV()

export const MMKVKeyValueStorage: IKeyValueStorage = {
	get: (key) => storage.getString(key),

	set: (key, value) => storage.set(key, value),
}
