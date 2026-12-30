import { font, radius, spacings } from "@/themes"
import type { ThemeType } from "@/themes"
import { resolveFontWeight } from "@/themes/utils/resolveFontWeight"
import { SetRow } from "./SetRowTypes"
import { MAX_FONT_SCALE } from "../../constants"

export const setRowVariantsKeys = {
	pending: "pending",
	current: "current",
	done: "done",
}

// Larguras fixas das colunas, para alinhar um cabeçalho externo com as linhas
export const setRowColumns = {
	number: 32,
	input: 72,
	check: 48,
}

export const setRowVariants = (
	theme: ThemeType,
): Record<keyof typeof setRowVariantsKeys, SetRow.Variant> => {
	const defaultContainer = {
		flexDirection: "row" as const,
		alignItems: "center" as const,
		gap: spacings.gap[12],
		paddingVertical: spacings.padding[8],
		paddingHorizontal: spacings.padding[12],
		borderWidth: 1,
		borderColor: theme.border["default-dim"],
		borderRadius: radius[16],
		backgroundColor: theme.surface.container,
	}

	const defaultVariant: SetRow.Variant = {
		container: defaultContainer,
		number: {
			width: setRowColumns.number,
			height: setRowColumns.number,
			justifyContent: "center" as const,
			alignItems: "center" as const,
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius.full,
		},
		numberText: {
			variant: "body-small-bold" as const,
			maxFontSizeMultiplier: MAX_FONT_SCALE.content,
		},
		textContainer: {
			flex: 1,
		},
		title: {
			variant: "body-large-bold" as const,
			maxFontSizeMultiplier: MAX_FONT_SCALE.content,
		},
		subtitle: {
			variant: "body-small-reg" as const,
			maxFontSizeMultiplier: MAX_FONT_SCALE.content,
			style: {
				color: theme.content["text-variant"],
			},
		},
		input: {
			width: setRowColumns.input,
			height: 48,
			padding: 0,
			textAlign: "center" as const,
			borderWidth: 1,
			borderColor: theme.border.default,
			borderRadius: radius[8],
			backgroundColor: theme.surface.background,
			color: theme.content["text-default"],
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[16],
		},
		inputFocused: {
			borderColor: theme.surface.brand,
		},
		inputEmpty: {
			fontFamily: resolveFontWeight("400"),
		},
		checkButton: {
			width: setRowColumns.check,
			height: setRowColumns.check,
			justifyContent: "center" as const,
			alignItems: "center" as const,
			borderWidth: 1,
			borderRadius: radius.full,
		},
	}

	return {
		pending: defaultVariant,
		current: {
			...defaultVariant,
			container: {
				...defaultContainer,
				borderColor: theme.surface.brand,
			},
		},
		done: {
			...defaultVariant,
			container: {
				...defaultContainer,
				backgroundColor: theme.surface["brand-opacity-10"],
			},
		},
	}
}
