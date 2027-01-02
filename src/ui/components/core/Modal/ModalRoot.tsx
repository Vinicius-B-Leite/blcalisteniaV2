import {
	Modal as RNModal,
	TouchableWithoutFeedback,
	Animated,
	Dimensions,
	Keyboard,
	View,
} from "react-native"
import { Modal } from "./ModalTypes"
import { ModalProvider } from "./ModalContext"
import { KeyboardAware } from "../KeyboardAware"
import { useAppTheme } from "../../../theme/hooks/useAppTheme"
import { createStyles } from "./styles"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useCallback, useEffect, useRef } from "react"

const { height: SCREEN_HEIGHT } = Dimensions.get("window")

export const ModalRoot = ({
	children,
	onClose,
	visible,
	isCloseDisabled = false,
}: Modal.RootProps) => {
	const { theme } = useAppTheme()
	const insets = useSafeAreaInsets()
	const styles = createStyles(theme, insets)

	const overlayOpacity = useRef(new Animated.Value(0)).current
	const containerTranslateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current

	const animateOpen = useCallback(() => {
		Animated.parallel([
			Animated.timing(overlayOpacity, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}),
			Animated.spring(containerTranslateY, {
				toValue: 0,
				damping: 20,
				stiffness: 90,
				useNativeDriver: true,
			}),
		]).start()
	}, [overlayOpacity, containerTranslateY])

	const closeThen = (action: () => void) => {
		if (isCloseDisabled) return

		Animated.parallel([
			Animated.timing(overlayOpacity, {
				toValue: 0,
				duration: 250,
				useNativeDriver: true,
			}),
			Animated.timing(containerTranslateY, {
				toValue: SCREEN_HEIGHT,
				duration: 250,
				useNativeDriver: true,
			}),
		]).start(({ finished }) => {
			if (finished) action()
		})
	}

	const handleClose = () => closeThen(onClose)

	useEffect(() => {
		if (visible) {
			// Aberto pelo campo da tela de trás, o teclado cobriria a folha
			Keyboard.dismiss()
			overlayOpacity.setValue(0)
			containerTranslateY.setValue(SCREEN_HEIGHT)
			animateOpen()
		}
	}, [visible, overlayOpacity, containerTranslateY, animateOpen])

	// Bloqueado no meio do fechamento, volta a abrir
	useEffect(() => {
		if (visible && isCloseDisabled) animateOpen()
	}, [visible, isCloseDisabled, animateOpen])

	return (
		<RNModal
			visible={visible}
			transparent
			animationType="none"
			onRequestClose={handleClose}
			statusBarTranslucent>
			<ModalProvider value={{ onClose: handleClose, closeThen }}>
				{/* Sem isto, o leitor de tela junta o conteúdo em um item só: no iOS quem
				    agrupa é o accessible, e no Android é o focusable, que vem do onPress */}
				<TouchableWithoutFeedback
					accessible={false}
					focusable={false}
					onPress={handleClose}>
					<Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
						{/* A animação fica fora da folha: se a view animada mudar de tamanho com o
						    teclado no meio da abertura, o iOS a devolve para fora da tela */}
						<Animated.View
							style={[
								styles.slidingArea,
								{ transform: [{ translateY: containerTranslateY }] },
							]}>
							<KeyboardAware.Root
								bottomSpace={insets.bottom}
								style={styles.keyboardAware}>
								<TouchableWithoutFeedback accessible={false}>
									<View style={styles.container}>
										<KeyboardAware.Scroll
											alwaysBounceVertical={false}
											contentContainerStyle={styles.content}>
											{children}
										</KeyboardAware.Scroll>
									</View>
								</TouchableWithoutFeedback>
							</KeyboardAware.Root>
						</Animated.View>
					</Animated.View>
				</TouchableWithoutFeedback>
			</ModalProvider>
		</RNModal>
	)
}
