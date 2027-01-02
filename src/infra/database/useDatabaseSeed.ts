import { useExerciseRepo } from "@/infra/repos"
import { useEffect, useState } from "react"
import { seedDefaultExercises } from "./seedDefaultExercises"

export const useDatabaseSeed = () => {
	const exerciseRepo = useExerciseRepo()
	const [isSeeding, setIsSeeding] = useState(true)

	const execute = async () => {
		try {
			await seedDefaultExercises(exerciseRepo)
		} finally {
			setIsSeeding(false)
		}
	}

	useEffect(() => {
		execute().catch((error: unknown) => {
			console.error("Error seeding database:", error)
		})
	}, [])

	return { execute, isSeeding }
}
