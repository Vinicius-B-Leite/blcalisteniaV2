import { IconType } from "@/components/core"

export namespace CardCalendar {
	export type OptionId =
		| "duration"
		| "exercises"
		| "create-workout"
		| "start-workout"
		| "details"

	export type OptionProps = {
		id: OptionId
		iconName: IconType.Names
		label: string
		onPress?: () => void
	}
}
