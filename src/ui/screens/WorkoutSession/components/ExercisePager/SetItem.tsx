import { MAX_REPS } from "@/constants"
import { timeUtils } from "@/utils"
import { SetRow } from "../SetRow"
import { ExercisePager } from "./types"
import { WORKOUT_SESSION_SCREEN_TEST_IDS } from "../../constants"

const MAX_REPS_DIGITS = String(MAX_REPS).length

const getVariant = (isDone: boolean, isCurrent: boolean) => {
	if (isDone) return "done"
	return isCurrent ? "current" : "pending"
}

const getRestText = (rest: number) =>
	rest < 1 ? "Sem descanso" : `${timeUtils.formatSeconds(rest)} de descanso`

export const SetItem = ({
	set,
	order,
	progress,
	suggestedReps,
	isCurrent,
	onToggle,
	onChangeReps,
	onRepsFocus,
	onRepsBlur,
	onRepsSubmit,
}: ExercisePager.SetItemProps) => {
	return (
		<SetRow.Root
			variant={getVariant(!!progress?.isDone, isCurrent)}
			testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM}>
			<SetRow.Number>{order}</SetRow.Number>
			<SetRow.TextContainer>
				<SetRow.Title testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_REPS}>
					{set.reps} reps
				</SetRow.Title>
				<SetRow.Subtitle testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_REST}>
					{getRestText(set.rest)}
				</SetRow.Subtitle>
			</SetRow.TextContainer>
			<SetRow.Input
				value={progress?.reps ?? ""}
				placeholder={String(suggestedReps)}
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
				onPress={onToggle}
				testID={WORKOUT_SESSION_SCREEN_TEST_IDS.SET_ITEM_CHECK_BUTTON({
					id: set.id,
				})}
			/>
		</SetRow.Root>
	)
}
