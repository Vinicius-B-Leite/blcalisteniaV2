import { View } from "react-native"
import { FlashList } from "@shopify/flash-list"
import { Text } from "@/components/core"
import { useAppTheme, useStyles } from "@/themes"
import { ITEM_WIDTH, SEPARATOR_WIDTH, stylesTheme } from "./styles"
import { ImageSelector as Types } from "./types"
import { ImageItem } from "./ImageItem"
import { AddImageItem } from "./AddImageItem"
import { IMAGE_OPTIONS } from "./constants"

const ItemSeparator = () => {
	const styles = useStyles(stylesTheme)
	return <View style={styles.itemSeparator} />
}

export const ImageSelector = ({
	selectedImage,
	onImageSelect,
	onAddImage,
	isAddingImage,
}: Types.Props) => {
	const { theme } = useAppTheme()
	const styles = stylesTheme(theme)

	return (
		<View style={styles.container}>
			<Text variant="body-small-bold" style={styles.title}>
				Opções
			</Text>

			<FlashList
				data={IMAGE_OPTIONS}
				extraData={selectedImage}
				estimatedItemSize={ITEM_WIDTH + SEPARATOR_WIDTH}
				horizontal
				showsHorizontalScrollIndicator={false}
				ItemSeparatorComponent={ItemSeparator}
				keyExtractor={(item) => item.id}
				ListHeaderComponentStyle={styles.listHeader}
				ListHeaderComponent={
					<AddImageItem onPress={onAddImage} isLoading={isAddingImage} />
				}
				renderItem={({ item }) => (
					<ImageItem
						id={item.id}
						source={item.source}
						isSelected={selectedImage === item.id}
						onPress={onImageSelect}
					/>
				)}
			/>
		</View>
	)
}
