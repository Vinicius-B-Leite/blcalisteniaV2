import Svg, { Path } from "react-native-svg"
import { useAppTheme } from "@/themes"
import { LOGO } from "./constants"

// As letras BL da Inter Black em contorno: aparecem no primeiro quadro, sem esperar a fonte carregar
export const Logo = () => {
	const { theme } = useAppTheme()

	return (
		<Svg width={LOGO.width} height={LOGO.height} viewBox="45 -727 1112 727">
			<Path
				fill={theme.surface.brand}
				d="M45 0L45 -727L360 -727Q443 -727 500 -705Q557 -682 585 -641Q614 -601 614 -546Q614 -505 597 -472Q579 -438 548 -416Q516 -394 474 -386L474 -380Q521 -378 559 -356Q597 -334 620 -296Q642 -257 642 -206Q642 -146 612 -100Q581 -53 524 -27Q467 0 388 0ZM242 -156L338 -156Q385 -156 410 -175Q434 -194 434 -230Q434 -255 423 -272Q411 -290 390 -299Q370 -308 341 -308L242 -308ZM242 -435L327 -435Q352 -435 371 -443Q390 -451 400 -467Q411 -482 411 -504Q411 -537 388 -555Q365 -573 329 -573L242 -573Z"
			/>
			<Path
				fill={theme.surface.brand}
				d="M660 0L660 -727L859 -727L859 -162L1157 -162L1157 0Z"
			/>
		</Svg>
	)
}
