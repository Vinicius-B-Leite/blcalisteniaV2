import { Animated, View } from "react-native"
import { useStyles } from "@/themes"
import { ANIMATED_SPLASH_TEST_IDS } from "./constants"
import { Logo } from "./Logo"
import { stylesTheme } from "./styles"
import { Torso } from "./Torso"
import { useAnimatedSplash } from "./useAnimatedSplash"

type AnimatedSplashProps = {
	isAppReady: boolean
}

// Continua a splash nativa, que só aceita imagem parada: começa no mesmo BL, faz a pull up e abre o
// app. Se o app ainda estiver carregando no fim, o BL espera na tela
export const AnimatedSplash = ({ isAppReady }: AnimatedSplashProps) => {
	const styles = useStyles(stylesTheme)
	const { states, actions } = useAnimatedSplash(isAppReady)
	const { animatedStyles } = states

	if (states.isFinished) return null

	const arm = (
		<>
			<Animated.View style={[styles.limb, animatedStyles.upperArm]} />
			<Animated.View style={[styles.limb, animatedStyles.forearm]} />
		</>
	)

	return (
		<Animated.View
			testID={ANIMATED_SPLASH_TEST_IDS.CONTAINER}
			style={[styles.container, animatedStyles.container]}
			onLayout={actions.handleLayout}>
			<Animated.View style={[styles.layer, animatedStyles.scene]}>
				<View style={styles.origin}>
					<Animated.View style={[styles.bar, animatedStyles.bar]} />
				</View>
				<Animated.View style={[styles.layer, animatedStyles.person]}>
					<View style={styles.origin}>
						<Animated.View style={[styles.body, animatedStyles.body]}>
							<View style={styles.head} />
							<View style={styles.torso}>
								<Torso />
							</View>
						</Animated.View>
						<View style={styles.arm}>{arm}</View>
						<View style={[styles.arm, styles.mirrored]}>{arm}</View>
					</View>
				</Animated.View>
			</Animated.View>
			<Animated.View style={[styles.logo, animatedStyles.logo]}>
				<Logo />
			</Animated.View>
		</Animated.View>
	)
}
