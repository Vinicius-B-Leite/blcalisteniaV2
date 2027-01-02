import { spacings, useStyles } from "@/themes"
import { stylesTheme } from "./styles"
import { CategoryFilter as CategoryFilterTypes } from "./types"
import { CategoryChip } from "./CategoryChip"
import { MUSCLES_GROUPS_ARRAY } from "@/constants"
import { List, Pressable, Text } from "@/components/core"
import { SEARCH_EXERCISES_SCREEN_TEST_IDS } from "../../constants"

const ESTIMATED_CHIP_WIDTH = 63

export function CategoryFilter({
	selectedCategory,
	onSelectCategory,
	onlyCustom,
	onToggleOnlyCustom,
}: CategoryFilterTypes.Props) {
	const styles = useStyles(stylesTheme)

	return (
		<List
			data={MUSCLES_GROUPS_ARRAY}
			extraData={selectedCategory}
			estimatedItemSize={ESTIMATED_CHIP_WIDTH}
			gap={spacings.gap[8]}
			ListHeaderComponentStyle={styles.listHeader}
			ListHeaderComponent={
				<Pressable.Root
					onPress={onToggleOnlyCustom}
					testID={SEARCH_EXERCISES_SCREEN_TEST_IDS.ONLY_CUSTOM_FILTER}
					style={[styles.chip, onlyCustom && styles.chipSelected]}>
					<Text
						variant="body-small-reg"
						style={[styles.chipText, onlyCustom && styles.chipTextSelected]}>
						Meus exercícios
					</Text>
				</Pressable.Root>
			}
			renderItem={({ item }) => (
				<CategoryChip
					muscleGroup={item}
					isSelected={item === selectedCategory}
					onPress={() => onSelectCategory(item)}
				/>
			)}
			keyExtractor={(item) => item}
			horizontal
		/>
	)
}
