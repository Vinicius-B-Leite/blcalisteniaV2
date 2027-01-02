export interface ImagePickerResult {
	canceled: boolean
	assets?: Array<{
		uri: string
		width: number
		height: number
		fileName?: string
	}>
}

export interface IImageStorage {
	pickImageFromGallery: () => Promise<ImagePickerResult>

	saveImageToAppDirectory: (uri: string, prefix: string) => Promise<{ uri: string }>

	getImagePath: (imageUrl: string) => string | undefined

	// O nome do arquivo de uma imagem salva pelo app; as outras voltam como vieram.
	// É o que deve ser guardado: no iOS, a pasta do app muda quando ele é atualizado.
	getImageFileName: (imageUrl: string) => string

	deleteImage: (imageUrl: string) => Promise<void>

	// Todas as cópias que o app guarda. As fotos da galeria não são tocadas
	deleteAllImages: () => Promise<void>

	isAppDirectoryImage: (imageUrl: string) => boolean

	isLocalImage: (imageUrl: string) => boolean
}
