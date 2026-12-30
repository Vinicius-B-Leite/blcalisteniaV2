import { SetRow } from "../SetRow"
import { ExercisePager } from "./types"
import { useSetItem } from "./useSetItem"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

const MAX_REPS_DIGITS = 3

const getVariant = (isDone: boolean, isCurrent: boolean) => {
	if (isDone) return "done"
	return isCurrent ? "current" : "pending"
}

export const SetItem = ({
	set,
	order,
	progress,
	isCurrent,
	onToggle,
	onChangeReps,
	onRepsFocus,
	onRepsBlur,
	onRepsSubmit,
}: ExercisePager.SetItemProps) => {
	const { actions, refs } = useSetItem({ progress, onToggle })

	return (
		<SetRow.Root
			variant={getVariant(!!progress?.isDone, isCurrent)}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM}>
			<SetRow.Number>{order}</SetRow.Number>
			<SetRow.TextContainer>
				<SetRow.Title testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_REPS}>
					{set.reps} reps
				</SetRow.Title>
				<SetRow.Subtitle>{set.rest}s de descanso</SetRow.Subtitle>
			</SetRow.TextContainer>
			<SetRow.Input
				ref={refs.repsInputRef}
				value={progress?.reps ?? ""}
				placeholder={String(set.reps)}
				maxLength={MAX_REPS_DIGITS}
				accessibilityLabel={`Repetições feitas na série ${order}`}
				onChangeText={onChangeReps}
				onFocus={onRepsFocus}
				onBlur={onRepsBlur}
				onSubmitEditing={onRepsSubmit}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_INPUT({ id: set.id })}
			/>
			<SetRow.CheckButton
				accessibilityLabel={`Série ${order} concluída`}
				onPress={actions.handleCheckPress}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_CHECK_BUTTON({
					id: set.id,
				})}
			/>
		</SetRow.Root>
	)
}
