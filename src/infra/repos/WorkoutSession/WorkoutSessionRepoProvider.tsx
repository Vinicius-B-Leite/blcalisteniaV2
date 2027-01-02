import { createContext, useContext } from "react"
import { IWorkoutSessionRepo } from "@/domains/WorkoutSession"

const WorkoutSessionRepoContext = createContext({} as IWorkoutSessionRepo)

export const WorkoutSessionRepoProvider = WorkoutSessionRepoContext.Provider

export const useWorkoutSessionRepo = () => {
	const context = useContext(WorkoutSessionRepoContext)
	if (!context) {
		throw new Error(
			"useWorkoutSessionRepo must be used within a WorkoutSessionRepoProvider",
		)
	}
	return context
}
