import { useState } from "react"
import { StyleSheet, View } from "react-native"
import { act, fireEvent, render, screen } from "@/tests"
import { List, ListTypes, Text } from ".."

const LIST_ID = "list"
const ITEM_ID = "item"

describe("List", () => {
	it.each([
		{ horizontal: false, side: "height" },
		{ horizontal: true, side: "width" },
	] as const)(
		"should put the gap only between the items when horizontal is $horizontal",
		({ horizontal, side }) => {
			renderList({ horizontal, gap: 12 })

			expect(screen.queryAllByTestId(ITEM_ID).length).toBe(3)
			expect(countGaps(side, 12)).toBe(2)
		},
	)

	it("should keep the keyboard open on the first tap and close it when scrolling", () => {
		renderList()

		const { keyboardShouldPersistTaps, keyboardDismissMode } =
			screen.getByTestId(LIST_ID).props
		expect(keyboardShouldPersistTaps).toBe("handled")
		expect(keyboardDismissMode).toBe("on-drag")
	})

	it("should redraw the items when the extraData changes", () => {
		const getTexts = () =>
			screen.getAllByTestId(ITEM_ID).map(({ props }) => props.children)
		render(<SelectableList />)
		expect(getTexts()).toEqual(["a", "b", "c"])

		fireEvent.press(screen.getAllByTestId(ITEM_ID)[1])

		expect(getTexts()).toEqual(["a", "selecionado", "c"])
	})

	it("should not pull to refresh without an onRefresh", () => {
		renderList()

		expect(screen.getByTestId(LIST_ID).props.refreshControl).toBeUndefined()
	})

	it("should pull to refresh with an onRefresh", () => {
		const onRefresh = jest.fn()
		renderList({ onRefresh, isRefreshing: true })

		const { refreshControl } = screen.getByTestId(LIST_ID).props
		act(() => refreshControl.props.onRefresh())

		expect(refreshControl.props.refreshing).toBe(true)
		expect(onRefresh).toHaveBeenCalledTimes(1)
	})
})

const listProps: ListTypes.Props<string> = {
	testID: LIST_ID,
	data: ["a", "b", "c"],
	keyExtractor: (item) => item,
	estimatedItemSize: 20,
	renderItem: ({ item }) => (
		<Text variant="caption-reg" testID={ITEM_ID}>
			{item}
		</Text>
	),
}

const renderList = (props: Partial<ListTypes.Props<string>> = {}) =>
	render(<List {...listProps} {...props} />)

function SelectableList() {
	const [selected, setSelected] = useState<string | null>(null)

	return (
		<List
			{...listProps}
			extraData={selected}
			renderItem={({ item }) => (
				<Text
					variant="caption-reg"
					testID={ITEM_ID}
					onPress={() => setSelected(item)}>
					{item === selected ? "selecionado" : item}
				</Text>
			)}
		/>
	)
}

function countGaps(side: "height" | "width", size: number) {
	return screen.UNSAFE_getAllByType(View).filter(({ props }) => {
		const style = StyleSheet.flatten(props.style)
		return style && Object.keys(style).length === 1 && style[side] === size
	}).length
}
