jest.mock("expo-router", () => ({
	useRouter: jest.fn(),
	useLocalSearchParams: jest.fn().mockReturnValue({}),
}))

jest.mock("@/hooks", () => ({
	...jest.requireActual("@/hooks"),
	useDebounceValue: (value: unknown) => value,
}))

// A FlashList só desenha os itens que cabem no tamanho medido na tela, e no Jest nada é medido.
// O setup da biblioteca informa um tamanho de tela, mas aí só aparecem os primeiros itens: aqui
// todos são desenhados, para os testes contarem a lista inteira
jest.mock("@shopify/flash-list", () => {
	const flashList =
		jest.requireActual<typeof import("@shopify/flash-list")>("@shopify/flash-list")

	class FullyRenderedFlashList<TItem> extends flashList.FlashList<TItem> {
		static defaultProps = {
			...flashList.FlashList.defaultProps,
			estimatedListSize: { height: 900, width: 400 },
			renderAheadOffset: Number.MAX_SAFE_INTEGER,
			// O item extra, usado para medir a altura, sairia só depois da medição
			disableHorizontalListHeightMeasurement: true,
		}
	}

	return { ...flashList, FlashList: FullyRenderedFlashList }
})

// waitFor e findBy só olham a tela a cada 50 ms, e a biblioteca não tem opção global para
// mudar isso. Com timers falsos fica o padrão, porque ali o intervalo avança o relógio.
jest.mock("@testing-library/react-native/build/wait-for", () => {
	const { default: waitFor } = jest.requireActual<
		typeof import("@testing-library/react-native/build/wait-for")
	>("@testing-library/react-native/build/wait-for")
	const { jestFakeTimersAreEnabled } = jest.requireActual<
		typeof import("@testing-library/react-native/build/helpers/timers")
	>("@testing-library/react-native/build/helpers/timers")
	const { ErrorWithStack } = jest.requireActual<
		typeof import("@testing-library/react-native/build/helpers/errors")
	>("@testing-library/react-native/build/helpers/errors")

	const fastWaitFor: typeof waitFor = (expectation, options) =>
		waitFor(expectation, {
			// Sem isso, a falha apontaria para este arquivo, e não para a linha do teste
			stackTraceError: new ErrorWithStack("STACK_TRACE_ERROR", fastWaitFor),
			...(!jestFakeTimersAreEnabled() && { interval: 10 }),
			...options,
		})

	return { __esModule: true, default: fastWaitFor }
})
