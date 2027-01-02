import { IWorkoutSessionRepo } from "@/domains/WorkoutSession"
import { select } from "@/utils"

const WorkoutSessionRepo = select.env<IWorkoutSessionRepo>({
	test: () =>
		require("./inMemory/InMemoryWorkoutSessionRepo").InMemoryWorkoutSessionRepo,
	default: () =>
		require("./watermelon/WatermelonWorkoutSessionRepo").WatermelonWorkoutSessionRepo,
})

export { WorkoutSessionRepo }
