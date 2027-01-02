import { View } from "react-native"
import { List, Text } from "@/components/core"
import { useAppTheme } from "@/themes"
import { ITEM_GAP, ITEM_WIDTH, stylesTheme } from "./styles"
import { ImageSelector as Types } from "./types"
import { ImageItem } from "./ImageItem"
import { AddImageItem } from "./AddImageItem"
import { IMAGE_OPTIONS } from "./constants"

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

			<List
				data={IMAGE_OPTIONS}
				extraData={selectedImage}
				estimatedItemSize={ITEM_WIDTH}
				gap={ITEM_GAP}
				horizontal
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
