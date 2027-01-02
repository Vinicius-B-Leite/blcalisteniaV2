import {
	DeviceEventEmitter,
	KeyboardAvoidingView,
	Platform,
	StyleSheet,
	View,
} from "react-native"
import { act, fireEvent, render, screen } from "@/tests"
import { KeyboardAware } from "../KeyboardAware"
import { Text } from ".."

const CONTENT_ID = "content"

// Um Android com a tela de ponta a ponta: o app ocupa também a barra de status e a de navegação
const SCREEN_HEIGHT = 900
const STATUS_BAR = 40
const NAVIGATION_BAR = 48
const KEYBOARD_HEIGHT = 300
const KEYBOARD_TOP = SCREEN_HEIGHT - NAVIGATION_BAR - KEYBOARD_HEIGHT

describe("KeyboardAware on Android", () => {
	beforeEach(() => {
		jest.replaceProperty(Platform, "OS", "android")
	})

	afterEach(() => {
		jest.restoreAllMocks()
	})

	it("should make room for the keyboard and give it back when it closes", async () => {
		renderScreen()
		expect(getBottomSpace()).toBe(0)

		await openKeyboard()
		expect(getBottomSpace()).toBe(KEYBOARD_HEIGHT)

		await closeKeyboard()
		expect(getBottomSpace()).toBe(0)
	})

	it("should make room again the next time the keyboard opens", async () => {
		renderScreen()
		await openKeyboard()
		await closeKeyboard()

		await openKeyboard()

		expect(getBottomSpace()).toBe(KEYBOARD_HEIGHT)
	})
})

function renderScreen() {
	render(
		<KeyboardAware.Root bottomSpace={NAVIGATION_BAR}>
			<Text variant="body-small-reg" testID={CONTENT_ID}>
				Conteúdo
			</Text>
		</KeyboardAware.Root>,
	)
	fireEvent(screen.getByTestId(CONTENT_ID), "layout", {
		persist: jest.fn(),
		nativeEvent: { layout: { x: 0, y: 0, width: 400, height: SCREEN_HEIGHT } },
	})
}

function openKeyboard() {
	return sendKeyboardEvent("keyboardDidShow", KEYBOARD_TOP)
}

// Ao fechar, o Android informa a altura da área visível, sem contar as barras
function closeKeyboard() {
	return sendKeyboardEvent(
		"keyboardDidHide",
		SCREEN_HEIGHT - STATUS_BAR - NAVIGATION_BAR,
	)
}

function sendKeyboardEvent(name: string, screenY: number) {
	return act(async () => {
		DeviceEventEmitter.emit(name, {
			endCoordinates: { screenX: 0, screenY, width: 400, height: 0 },
		})
	})
}

function getBottomSpace() {
	// O KeyboardAware.Root não recebe testID
	const [container] = screen
		.UNSAFE_getByType(KeyboardAvoidingView)
		.findAllByType(View)
	return StyleSheet.flatten(container.props.style)?.paddingBottom ?? 0
}
