import { useEffect, useMemo } from "react"
import { Animated, Image } from "react-native"
import { useAppQuery } from "@/hooks"
import { useAppTheme } from "@/themes/hooks"
import { ExerciseCard } from "./types"

type UseExerciseCardParams = Pick<ExerciseCard.Props, "id" | "isSelected" | "bannerUrl">

const checkBanner = (url: string) =>
	new Promise<boolean>((resolve) => {
		Image.getSize(
			url,
			() => resolve(true),
			() => resolve(false),
		)
	})

// A lista recicla o card: o mesmo componente passa a mostrar outro exercício. Por isso nada
// aqui fica em useState: o valor do exercício anterior apareceria no seguinte
export const useExerciseCard = ({ id, isSelected, bannerUrl }: UseExerciseCardParams) => {
	const { theme } = useAppTheme()

	// O resultado é de cada imagem, e o cache evita o carregamento de novo na volta da rolagem
	const { data: hasBanner = false, isLoading: isBannerLoading } = useAppQuery<boolean>({
		queryKey: ["exercise-banner", bannerUrl],
		queryFn: () => checkBanner(bannerUrl ?? ""),
		enabled: !!bannerUrl,
	})

	// Um valor por exercício: o card reciclado já começa na cor certa, sem animar
	const animatedValue = useMemo(() => new Animated.Value(isSelected ? 1 : 0), [id])

	useEffect(() => {
		Animated.timing(animatedValue, {
			toValue: isSelected ? 1 : 0,
			duration: 300,
			useNativeDriver: false,
		}).start()
	}, [isSelected, animatedValue])

	const rotation = animatedValue.interpolate({
		inputRange: [0, 1],
		outputRange: ["0deg", "45deg"],
	})

	const backgroundColor = animatedValue.interpolate({
		inputRange: [0, 1],
		outputRange: [theme.surface.background, theme.surface["brand-opacity-20"]],
	})

	return {
		states: {
			hasBanner,
			isBannerLoading,
			rotation,
			backgroundColor,
		},
	}
}
