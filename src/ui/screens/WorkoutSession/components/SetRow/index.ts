import { SetRowRoot } from "./SetRowRoot"
import { SetRowNumber } from "./SetRowNumber"
import { SetRowTextContainer } from "./SetRowTextContainer"
import { SetRowTitle } from "./SetRowTitle"
import { SetRowSubtitle } from "./SetRowSubtitle"
import { SetRowInput } from "./SetRowInput"
import { SetRowCheckButton } from "./SetRowCheckButton"

export const SetRow = {
	Root: SetRowRoot,
	Number: SetRowNumber,
	TextContainer: SetRowTextContainer,
	Title: SetRowTitle,
	Subtitle: SetRowSubtitle,
	Input: SetRowInput,
	CheckButton: SetRowCheckButton,
}

export { type SetRow as SetRowTypes } from "./SetRowTypes"
export { setRowVariants, setRowVariantsKeys, setRowColumns } from "./SetRowVariants"
