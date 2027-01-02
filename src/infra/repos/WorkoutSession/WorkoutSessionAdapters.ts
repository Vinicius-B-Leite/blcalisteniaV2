import { CATEGORIES } from "@/constants"
import {
	CreateWorkoutSessionExerciseParams,
	CreateWorkoutSessionParams,
	CreateWorkoutSessionSetParams,
	WorkoutSessionExerciseModel,
	WorkoutSessionModel,
	WorkoutSessionSetModel,
} from "@/domains/WorkoutSession"
import WorkoutSessionExercisesModel from "@/infra/database/watermelon/models/WorkoutSessionExercisesModel"
import WorkoutSessionSetsModel from "@/infra/database/watermelon/models/WorkoutSessionSetsModel"
import WorkoutSessionsModel from "@/infra/database/watermelon/models/WorkoutSessionsModel"

export const workoutSessionAdapters = {
	toDomain: (
		data: WorkoutSessionsModel,
		exercises: WorkoutSessionExerciseModel[],
	): WorkoutSessionModel => ({
		id: data.id,
		userId: data.user.id,
		workoutId: data.workoutId,
		workoutTitle: data.workoutTitle,
		workoutDescription: data.workoutDescription,
		workoutCategory: CATEGORIES[data.workoutCategory as keyof typeof CATEGORIES],
		workoutImageUrl: data.workoutImageUrl,
		startDate: data.startDate,
		endDate: data.endDate,
		plannedExercisesCount: data.plannedExercisesCount,
		exercises,
	}),

	toDTO: (data: CreateWorkoutSessionParams): Partial<WorkoutSessionsModel> => ({
		workoutId: data.workoutId,
		workoutTitle: data.workoutTitle,
		workoutDescription: data.workoutDescription,
		workoutCategory: data.workoutCategory,
		workoutImageUrl: data.workoutImageUrl,
		startDate: data.startDate,
		endDate: data.endDate,
		plannedExercisesCount: data.plannedExercisesCount,
	}),
}

export const workoutSessionExerciseAdapters = {
	toDomain: (
		data: WorkoutSessionExercisesModel,
		sets: WorkoutSessionSetsModel[],
	): WorkoutSessionExerciseModel => ({
		id: data.id,
		exerciseId: data.exerciseId,
		name: data.name,
		musclesGroups: data.musclesGroups,
		bannerUrl: data.bannerUrl,
		position: data.position,
		sets: sets.map(workoutSessionSetAdapters.toDomain),
	}),

	toDTO: (
		data: CreateWorkoutSessionExerciseParams,
	): Partial<WorkoutSessionExercisesModel> => ({
		exerciseId: data.exerciseId,
		name: data.name,
		musclesGroups: data.musclesGroups,
		bannerUrl: data.bannerUrl,
		position: data.position,
	}),
}

export const workoutSessionSetAdapters = {
	toDomain: (data: WorkoutSessionSetsModel): WorkoutSessionSetModel => ({
		id: data.id,
		position: data.position,
		plannedReps: data.plannedReps,
		plannedRest: data.plannedRest,
		reps: data.reps,
		rest: data.rest,
	}),

	toDTO: (data: CreateWorkoutSessionSetParams): Partial<WorkoutSessionSetsModel> => ({
		position: data.position,
		plannedReps: data.plannedReps,
		plannedRest: data.plannedRest,
		reps: data.reps,
		rest: data.rest,
	}),
}
