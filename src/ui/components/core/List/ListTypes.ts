import { FlashListProps } from "@shopify/flash-list"

export namespace List {
	// Só o que o app usa da biblioteca: para trocá-la, muda esta pasta, e não as telas
	type LibraryProps<TItem> = Pick<
		FlashListProps<TItem>,
		| "data"
		| "renderItem"
		| "horizontal"
		| "contentContainerStyle"
		| "showsVerticalScrollIndicator"
		| "ListHeaderComponent"
		| "ListHeaderComponentStyle"
		| "ListFooterComponent"
		| "ListEmptyComponent"
		| "onEndReached"
		| "testID"
	>

	export type Props<TItem> = LibraryProps<TItem> & {
		keyExtractor: (item: TItem, index: number) => string
		/** Altura média do item, ou largura na horizontal, sem contar o gap */
		estimatedItemSize: number
		/** Espaço entre os itens */
		gap?: number
		/** Tudo que muda o item e não está no data, como a seleção: sem isso, ele não redesenha */
		extraData?: unknown
		/** Liga o puxar para atualizar */
		onRefresh?: () => void
		isRefreshing?: boolean
	}
}
