import { EdgeInsets } from "react-native-safe-area-context"
import { spacings } from "@/themes"

// O espaço do fim da tela, em um lugar só. A área segura acaba na borda da barra do sistema,
// mesmo quando ela é transparente: sem somar nada, o conteúdo encosta nela

export const getScreenBottom = ({ bottom }: EdgeInsets) => bottom + spacings.padding[20]

// A tab bar flutua, e por isso fica mais perto da barra do sistema do que o conteúdo
export const getTabBarBottom = ({ bottom }: EdgeInsets) =>
	Math.max(bottom + spacings.padding[8], spacings.padding[20])
