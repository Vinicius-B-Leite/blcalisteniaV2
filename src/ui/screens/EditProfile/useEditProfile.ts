import { useRouter } from "expo-router"
import { useForm } from "react-hook-form"
import { getInformedName, useAuth, useUpdateUserName } from "@/domains/Auth"

export type EditProfileForm = { name: string }

export const useEditProfile = () => {
	const router = useRouter()
	const { auth } = useAuth()
	const { execute: updateUserName, isLoading, hasFailed } = useUpdateUserName()

	const savedName = (auth && getInformedName(auth)) ?? ""
	// Sem schema: a máscara do campo já não deixa entrar o que não vale, e o nome vazio só
	// desabilita o botão, sem mensagem
	const form = useForm<EditProfileForm>({ defaultValues: { name: savedName } })
	const name = form.watch("name").trim()

	const handleSave = async () => {
		try {
			await updateUserName({ name })
			router.back()
		} catch {
			// A tela continua aberta, com o que foi digitado, e mostra o erro pelo hasSaveFailed
		}
	}

	return {
		states: {
			control: form.control,
			canSave: name !== "" && name !== savedName,
			isSaving: isLoading,
			hasSaveFailed: hasFailed,
		},
		actions: {
			handleSave,
		},
	}
}
