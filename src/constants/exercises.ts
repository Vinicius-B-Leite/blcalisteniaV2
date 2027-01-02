import { ExerciseModel } from "@/domains/Exercise"

export const defaultExercises: Omit<ExerciseModel, "id" | "userId">[] = [
	{
		name: "Pull-up",
		musclesGroups: ["back", "biceps"],
	},
	{
		name: "Push-up",
		musclesGroups: ["chest", "triceps", "shoulders"],
	},
	{
		name: "Squat",
		musclesGroups: ["legs"],
	},
	{
		name: "Plank",
		musclesGroups: ["core"],
	},
	{
		name: "Dips",
		musclesGroups: ["triceps", "chest", "shoulders"],
	},
	{
		name: "Leg Raises",
		musclesGroups: ["core", "legs"],
	},
	{
		name: "Handstand Push-up",
		musclesGroups: ["shoulders", "triceps", "core"],
	},
	{
		name: "Muscle-up",
		musclesGroups: ["back", "chest", "biceps", "triceps"],
	},
	{
		name: "L-sit",
		musclesGroups: ["core", "shoulders"],
	},
	{
		name: "Pistol Squat",
		musclesGroups: ["legs", "core"],
	},
]
