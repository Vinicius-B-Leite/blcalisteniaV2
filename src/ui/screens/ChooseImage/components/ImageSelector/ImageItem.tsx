import { Image } from "react-native"
import { useAppTheme } from "@/themes"
import { stylesTheme } from "./styles"
import { ImageSelector as Types } from "./types"
import { Pressable } from "@/components/core"

export const ImageItem = ({ id, source, isSelected, onPress }: Types.ImageItemProps) => {
	const { theme } = useAppTheme()
	const styles = stylesTheme(theme)

	return (
		<Pressable.Root
			style={[styles.imageItem, isSelected && styles.imageItemSelected]}
			onPress={() => onPress(id)}>
			{/* Sem key, o item reciclado pela lista mostra a imagem anterior até a nova carregar */}
			<Image key={id} source={source} style={styles.image} resizeMode="cover" />
		</Pressable.Root>
	)
}
