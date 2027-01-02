// Para valores pequenos e soltos, como uma preferência. Os dados do usuário ficam no WatermelonDB.
// É síncrono: o valor já está disponível no primeiro render
export interface IKeyValueStorage {
	get: (key: string) => string | undefined

	set: (key: string, value: string) => void
}
