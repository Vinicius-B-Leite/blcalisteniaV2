import { Image, ScrollView, View } from "react-native"
import { Text, Button } from "@/components/core"
import { useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { WORKOUT_LIST_SCREEN_TEST_IDS } from "../../constants"

type EmptyStateProps = {
	handleOpenModal(): void
}

export const EmptyState = ({ handleOpenModal }: EmptyStateProps) => {
	const styles = useStyles(stylesTheme)
	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			contentContainerStyle={styles.container}
			testID={WORKOUT_LIST_SCREEN_TEST_IDS.EMPTY_STATE}>
			<View style={styles.content}>
				<View style={styles.imagesContainer}>
					<Image
						source={require("../../../../../assets/imgs/workout-banner-2.webp")}
						style={[styles.image, styles.image1]}
						resizeMode="cover"
					/>
					<Image
						source={require("../../../../../assets/imgs/workout-banner-3.webp")}
						style={[styles.image, styles.image2]}
						resizeMode="cover"
					/>
					<Image
						source={require("../../../../../assets/imgs/workout-banner-1.webp")}
						style={[styles.image, styles.image3]}
						resizeMode="cover"
					/>
				</View>
				<Text variant="title" style={styles.title}>
					Você ainda não tem treinos por aqui!
				</Text>
			</View>
			<View style={styles.footer}>
				<Text variant="body-large-regular" style={styles.description}>
					Comece agora criando o seu primeiro treino personalizado!
				</Text>
				<View style={styles.buttonsContainer}>
					<Button.Root onPress={handleOpenModal} variant="primary">
						<Button.Content>Criar treino</Button.Content>
					</Button.Root>
					<Button.Root variant="ghost">
						<Button.Content>Aproveitar sugestões</Button.Content>
					</Button.Root>
				</View>
			</View>
		</ScrollView>
	)
}
