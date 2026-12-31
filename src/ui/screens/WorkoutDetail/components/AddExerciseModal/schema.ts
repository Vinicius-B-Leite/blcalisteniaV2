import z from "zod"
import { MAX_REPS } from "@/constants"

export const schema = z.object({
	exerciseName: z.string().min(1, "O nome do exercício é obrigatório"),
	series: z
		.string()
		.min(1, "Campo obrigatório")
		.refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
			message: "Deve ser um número maior que 0",
		}),
	reps: z
		.string()
		.min(1, "Campo obrigatório")
		.refine(
			(val) => /^\d+$/.test(val) && Number(val) > 0 && Number(val) <= MAX_REPS,
			{ message: `Deve ser um número inteiro de 1 a ${MAX_REPS}` },
		),
	rest: z
		.string()
		.min(1, "Campo obrigatório")
		.refine((val) => !Number.isNaN(Number(val)) && Number(val) >= 0, {
			message: "Deve ser um número maior ou igual a 0",
		}),
})

export type FormSchema = z.infer<typeof schema>
