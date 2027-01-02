import { View } from "react-native"
import { FlashList } from "@shopify/flash-list"
import { Text } from "@/components/core"
import { Pressable } from "@/components/core"
import { useAppTheme, useStyles } from "@/themes/hooks"
import { createStyles } from "./styles"
import { CATEGORIES, Category, CATEGORY_LABELS } from "@/constants"

interface WorkoutTypeOption {
	label: string
	value: Category
}

const workoutTypes: WorkoutTypeOption[] = [
	{ label: CATEGORY_LABELS.strength, value: CATEGORIES.strength },
	{ label: CATEGORY_LABELS.mobility, value: CATEGORIES.mobility },
	{ label: CATEGORY_LABELS.resistance, value: CATEGORIES.resistance },
	{ label: CATEGORY_LABELS.flexibility, value: CATEGORIES.flexibility },
]

// Largura média do botão (83) e do separador (4)
const ESTIMATED_ITEM_SIZE = 87

const ItemSeparator = () => {
	const styles = useStyles(createStyles)
	return <View style={styles.itemSeparator} />
}

interface WorkoutTypeSelectorProps {
	selectedType?: Category
	onTypeChange?: (type: Category) => void
}

export const WorkoutTypeSelector = ({
	selectedType,
	onTypeChange,
}: WorkoutTypeSelectorProps) => {
	const { theme } = useAppTheme()
	const styles = createStyles(theme)

	const handleTypeSelect = (type: Category) => {
		onTypeChange?.(type)
	}

	const isTypeSelected = (type: Category) => selectedType === type

	return (
		<View style={styles.container}>
			<Text variant="body-small-bold" style={styles.label}>
				Tipo de treino
			</Text>

			<FlashList
				horizontal
				data={workoutTypes}
				extraData={selectedType}
				estimatedItemSize={ESTIMATED_ITEM_SIZE}
				ItemSeparatorComponent={ItemSeparator}
				keyExtractor={(item) => item.value}
				showsHorizontalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				renderItem={({ item: type }) => (
					<Pressable.Root
						onPress={() => handleTypeSelect(type.value)}
						style={[
							styles.typeButton,
							isTypeSelected(type.value) && styles.typeButtonSelected,
						]}>
						<Text
							variant="body-small-reg"
							style={[
								styles.typeText,
								isTypeSelected(type.value) && styles.typeTextSelected,
							]}>
							{type.label}
						</Text>
					</Pressable.Root>
				)}
			/>
		</View>
	)
}
