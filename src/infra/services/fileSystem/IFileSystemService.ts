export interface FileInfo {
	exists: boolean
	isDirectory?: boolean
	uri?: string
	size?: number
	modificationTime?: number
}

export interface CopyOptions {
	from: string
	to: string
}

export interface MakeDirectoryOptions {
	intermediates?: boolean
}

export interface IFileSystemService {
	documentDirectory: string

	cacheDirectory: string

	getInfoAsync: (fileUri: string) => Promise<FileInfo>

	createDirectory: (dirUri: string, options?: MakeDirectoryOptions) => Promise<void>

	ensureDirectoryExists: (dirUri: string) => Promise<void>

	copy: (options: CopyOptions) => Promise<void>

	// Uma pasta é apagada com tudo o que há nela
	delete: (fileUri: string) => Promise<void>
}
