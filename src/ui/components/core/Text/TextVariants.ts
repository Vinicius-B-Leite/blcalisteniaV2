import { TextStyle as RNTextStyle } from "react-native"
import { font } from "@/themes"
import type { ThemeType } from "@/themes"
import { resolveFontWeight } from "@/themes/utils/resolveFontWeight"
export const textVariantsKeys = {
	heading: "heading",
	title: "title",
	"title-small-reg": "title-small-reg",
	["title-large-bold"]: "title-large-bold",
	["body-large-regular"]: "body-large-regular",
	["title-small-bold"]: "title-small-bold",
	["body-large-bold"]: "body-large-bold",
	["body-small-reg"]: "body-small-reg",
	["body-small-bold"]: "body-small-bold",
	["caption-reg"]: "caption-reg",
	["display-large-bold"]: "display-large-bold",
	["display-small-bold"]: "display-small-bold",
}

export const textVariants = (
	theme: ThemeType,
): Record<keyof typeof textVariantsKeys, RNTextStyle> => {
	const defaultVariant: RNTextStyle = {
		fontFamily: font.family.inter,
		color: theme.content["text-default"],
	}

	return {
		heading: {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[24],
			lineHeight: font.lineHeight[32],
			letterSpacing: font.letterSpacing["-0.12"],
		},
		title: {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[22],
			lineHeight: font.lineHeight[28],
			letterSpacing: font.letterSpacing["-0.11"],
		},
		"title-large-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[18],
			lineHeight: font.lineHeight[24],
			letterSpacing: font.letterSpacing["-0.90"],
		},
		"body-large-regular": {
			...defaultVariant,
			fontFamily: resolveFontWeight("400"),
			fontSize: font.size[14],
			lineHeight: font.lineHeight[20],
			letterSpacing: font.letterSpacing["0"],
		},
		"body-large-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[14],
			lineHeight: font.lineHeight[20],
			letterSpacing: font.letterSpacing["0"],
		},
		"title-small-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[14],
			lineHeight: font.lineHeight[24],
			letterSpacing: font.letterSpacing["0"],
		},
		"title-small-reg": {
			...defaultVariant,
			fontFamily: resolveFontWeight("400"),
			fontSize: font.size[16],
			lineHeight: font.lineHeight[24],
			letterSpacing: font.letterSpacing["0"],
		},
		"body-small-reg": {
			...defaultVariant,
			fontFamily: resolveFontWeight("400"),
			fontSize: font.size[12],
			lineHeight: font.lineHeight[16],
			letterSpacing: font.letterSpacing["0.06"],
		},
		"body-small-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[12],
			lineHeight: font.lineHeight[16],
			letterSpacing: font.letterSpacing["0.06"],
		},
		"caption-reg": {
			...defaultVariant,
			fontFamily: resolveFontWeight("400"),
			fontSize: font.size[10],
			lineHeight: font.lineHeight[14],
			letterSpacing: font.letterSpacing["0.05"],
		},
		"display-large-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[72],
			lineHeight: font.lineHeight[80],
			letterSpacing: font.letterSpacing["0"],
		},
		"display-small-bold": {
			...defaultVariant,
			fontFamily: resolveFontWeight("700"),
			fontSize: font.size[48],
			lineHeight: font.lineHeight[56],
			letterSpacing: font.letterSpacing["0"],
		},
	}
}
