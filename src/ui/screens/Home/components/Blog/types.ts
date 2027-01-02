import { ArticleModel } from "@/domains/Article"

export namespace Blog {
	export type CardProps = {
		article: ArticleModel
		onPress: () => void
	}
}
