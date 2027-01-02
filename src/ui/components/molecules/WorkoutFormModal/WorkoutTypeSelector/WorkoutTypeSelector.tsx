import { View } from "react-native"
import { List, Pressable, Text } from "@/components/core"
import { spacings, useAppTheme } from "@/themes"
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

const ESTIMATED_BUTTON_WIDTH = 83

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

			<List
				horizontal
				data={workoutTypes}
				extraData={selectedType}
				estimatedItemSize={ESTIMATED_BUTTON_WIDTH}
				gap={spacings.gap[4]}
				keyExtractor={(item) => item.value}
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
