import type { ImageSourcePropType } from "react-native"

export type ArticleModel = {
	id: string
	title: string
	summary: string
	image: ImageSourcePropType
	content: string
}
