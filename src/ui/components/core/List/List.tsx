import { useCallback } from "react"
import { RefreshControl, View } from "react-native"
import { FlashList } from "@shopify/flash-list"
import { useAppTheme } from "@/themes"
import { List as ListTypes } from "./ListTypes"

// Em telas de distância do fim: a próxima página é pedida antes de a pessoa chegar lá
const END_REACHED_THRESHOLD = 0.3

// O único lugar do app que conhece a biblioteca de listas
export const List = <TItem,>({
	horizontal,
	estimatedItemSize,
	gap = 0,
	onRefresh,
	isRefreshing = false,
	...props
}: ListTypes.Props<TItem>) => {
	const { theme } = useAppTheme()
	const refreshColor = theme.content["icon-brand"]

	// Com useCallback porque um componente novo a cada render remontaria os separadores
	const Separator = useCallback(
		() => <View style={horizontal ? { width: gap } : { height: gap }} />,
		[horizontal, gap],
	)

	return (
		<FlashList
			horizontal={horizontal}
			estimatedItemSize={estimatedItemSize + gap}
			ItemSeparatorComponent={Separator}
			showsVerticalScrollIndicator={false}
			showsHorizontalScrollIndicator={false}
			// Sem isso, com o teclado aberto, o primeiro toque só fecharia o teclado
			keyboardShouldPersistTaps="handled"
			keyboardDismissMode={horizontal ? "none" : "on-drag"}
			onEndReachedThreshold={END_REACHED_THRESHOLD}
			refreshControl={
				onRefresh && (
					<RefreshControl
						refreshing={isRefreshing}
						onRefresh={onRefresh}
						colors={[refreshColor]}
						tintColor={refreshColor}
					/>
				)
			}
			{...props}
		/>
	)
}
