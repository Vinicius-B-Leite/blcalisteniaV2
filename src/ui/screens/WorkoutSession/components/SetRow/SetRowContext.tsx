import { createContext, useContext } from "react"
import { SetRow } from "./SetRowTypes"

export const SetRowContext = createContext<SetRow.ContextType | null>(null)

export const SetRowProvider = SetRowContext.Provider

export const useSetRowContext = () => {
	const context = useContext(SetRowContext)
	if (!context) {
		throw new Error("SetRow sub-components must be used within SetRow.Root")
	}
	return context
}
