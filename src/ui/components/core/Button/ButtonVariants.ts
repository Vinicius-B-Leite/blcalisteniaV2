import { spacings, radius } from "@/themes"
import type { ThemeType } from "@/themes"
import { Button } from "./ButtonTypes"

export const buttonVariantsKeys = {
	primary: "primary",
	ghost: "ghost",
	disabled: "disabled",
	ghostDisabled: "ghostDisabled",
	danger: "danger",
	link: "link",
}

export const buttonVariants = (
	theme: ThemeType,
): Record<keyof typeof buttonVariantsKeys, Button.Variant> => {
	const defaultVariant = {
		root: {
			gap: spacings.gap[8],
			padding: spacings.padding[8],
			borderRadius: radius[24],
			justifyContent: "center" as const,
			alignItems: "center" as const,
		},
		content: {
			variant: "title-small-bold" as const,
		},
	}

	const ghostRoot = {
		...defaultVariant.root,
		borderWidth: 0,
		borderColor: theme.content["text-default"],
	}

	return {
		primary: {
			root: {
				...defaultVariant.root,
				backgroundColor: theme.action["brand-background"],
			},
			content: {
				...defaultVariant.content,
				style: {
					color: theme.content["text-on-brand"],
				},
			},
		},
		ghost: {
			root: ghostRoot,
			content: {
				...defaultVariant.content,
			},
		},
		disabled: {
			root: {
				...defaultVariant.root,
				backgroundColor: theme.action["disabled-background"],
			},
			content: {
				...defaultVariant.content,
				style: {
					color: theme.content["always-white"],
				},
			},
		},
		// Sem fundo, como o ghost: só o texto fica cinza
		ghostDisabled: {
			root: ghostRoot,
			content: {
				...defaultVariant.content,
				style: {
					color: theme.content["text-variant"],
				},
			},
		},
		danger: {
			root: {
				...defaultVariant.root,
				backgroundColor: theme.accent.error,
			},
			content: {
				...defaultVariant.content,
				style: {
					color: theme.content["always-white"],
				},
			},
		},
		link: {
			root: {
				...defaultVariant.root,
				backgroundColor: "transparent",
			},
			content: {
				variant: "body-small-reg",
				style: {
					color: theme.content["text-brand"],
					textDecorationLine: "underline",
				},
			},
		},
	}
}
