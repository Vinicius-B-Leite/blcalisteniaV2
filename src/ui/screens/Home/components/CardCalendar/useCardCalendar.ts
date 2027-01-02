import { useRouter } from "expo-router"
import { Toast } from "@/components/core"
import {
	TodayWorkoutModel,
	useGetTodayWorkout,
	WeekDaysFrequency,
} from "@/domains/Workout"
import { getDoneExercises, WorkoutSessionModel } from "@/domains/WorkoutSession"
import { useAppScreenFocus } from "@/hooks"
import { dateUtils, timeUtils, workoutUtils } from "@/utils"
import { CardCalendar } from "./types"

const NOT_TRAINED_OPTION: CardCalendar.OptionProps = {
	id: "duration",
	iconName: "clock",
	label: "0min",
}

const getExercisesLabel = (session: WorkoutSessionModel) => {
	const { plannedExercisesCount } = session
	const doneCount = getDoneExercises(session).length
	const count =
		plannedExercisesCount === null
			? `${doneCount}`
			: `${doneCount}/${plannedExercisesCount}`
	const isSingular = (plannedExercisesCount ?? doneCount) === 1

	return `${count} ${isSingular ? "exercício" : "exercícios"}`
}

export const useCardCalendar = () => {
	const router = useRouter()
	const { todayWorkout, isLoading, refetchIfStale } = useGetTodayWorkout({
		onError: () => {
			// Criar um treino, por exemplo, atualiza a Home com outra tela aberta. Lá o
			// aviso pareceria uma falha do que a pessoa fez, e abrir a Home tenta de novo.
			if (!isFocusedRef.current) return

			Toast.show({
				variant: "error",
				message: "Não foi possível carregar seu treino de hoje",
			})
		},
	})

	const { isFocusedRef } = useAppScreenFocus(refetchIfStale)

	// Só falta quando a primeira carga falhou: o card fica como se não houvesse treino
	const today: TodayWorkoutModel = todayWorkout ?? {
		status: "no-workout",
		date: new Date(),
	}

	const weekDays = dateUtils.getWeekDates(today.date).map((date) => ({
		name: workoutUtils.getWeekDayLabel(date.getDay() as WeekDaysFrequency),
		number: date.getDate(),
		isToday: date.getDay() === today.date.getDay(),
	}))

	const handleCreateWorkout = () => {
		router.navigate({
			pathname: "/(application)/(tabs)/workout",
			params: { openCreateModal: "true" },
		})
	}

	const handleSeeDetails = () => {
		router.navigate({
			pathname: "/(application)/(tabs)/history",
			params: { showToday: "true" },
		})
	}

	const handleStartWorkout = (workoutId: string) => {
		router.push({
			pathname: "/(application)/workout/[workoutId]",
			params: { workoutId },
		})
	}

	const getOptions = (): CardCalendar.OptionProps[] => {
		switch (today.status) {
			case "no-workout":
				return [
					NOT_TRAINED_OPTION,
					{
						id: "create-workout",
						iconName: "dumbbells",
						label: "Criar treino",
						onPress: handleCreateWorkout,
					},
				]
			case "not-started":
				return [
					NOT_TRAINED_OPTION,
					{
						id: "start-workout",
						iconName: "play",
						label: "Iniciar treino",
						onPress: () => handleStartWorkout(today.workout.id),
					},
				]
			case "finished":
				return [
					{
						id: "duration",
						iconName: "clock",
						label: timeUtils.formatElapsedTime(
							today.session.startDate,
							today.session.endDate,
						),
					},
					{
						id: "exercises",
						iconName: "dumbbells",
						label: getExercisesLabel(today.session),
					},
					{
						id: "details",
						iconName: "notes",
						label: "Ver detalhes",
						onPress: handleSeeDetails,
					},
				]
		}
	}

	return {
		states: {
			isLoading,
			status: today.status,
			weekDays,
			options: getOptions(),
		},
	}
}
