// O numberOfLines com a fonte do sistema aumentada: o que cabia em N linhas cabe em N + 1. Não
// serve para texto em caixa de altura fixa
export const growLines = (lines: number, fontScale: number) =>
	fontScale > 1 ? lines + 1 : lines
