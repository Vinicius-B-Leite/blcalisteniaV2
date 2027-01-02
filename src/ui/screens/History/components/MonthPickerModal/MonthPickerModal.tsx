import { Modal } from "@/components/core"
import { useStyles } from "@/themes"
import { HISTORY_SCREEN_TEST_IDS } from "../../constants"
import { MonthGrid } from "./MonthGrid"
import { stylesTheme } from "./styles"
import { MonthPickerModal as MonthPickerModalTypes } from "./types"

export const MonthPickerModal = ({
	visible,
	onClose,
	...gridProps
}: MonthPickerModalTypes.Props) => {
	const styles = useStyles(stylesTheme)

	return (
		<Modal.Root visible={visible} onClose={onClose}>
			<Modal.Header />

			<Modal.Title>Escolha o mês</Modal.Title>

			<Modal.Content
				style={styles.content}
				testID={HISTORY_SCREEN_TEST_IDS.MONTH_PICKER}>
				<MonthGrid {...gridProps} />
			</Modal.Content>
		</Modal.Root>
	)
}
