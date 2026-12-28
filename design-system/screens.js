// Registro das telas: [arquivo em screens/, título, estados, status, caminho no app].
// status: 'rascunho' (desenhando) → 'aprovada' (falta implementar) → 'implementada' (já está no app).
// Tela nova entra aqui; o caminho no app só é necessário quando virar 'implementada'.
window.SCREENS = [
  ['onboarding', 'Onboarding', ['default'], 'implementada', 'src/ui/screens/Onboarding'],
  ['home', 'Home', ['default'], 'implementada', 'src/ui/screens/Home'],
  ['workout-list', 'Meus treinos', ['default', 'empty', 'loading', 'no-results', 'create', 'delete'], 'implementada', 'src/ui/screens/WorkoutList'],
  ['workout-detail', 'Detalhes do treino', ['default', 'empty', 'loading', 'add-exercise', 'edit-exercise', 'delete-exercise', 'edit-workout'], 'implementada', 'src/ui/screens/WorkoutDetail'],
  ['choose-image', 'Escolha imagem', ['default'], 'implementada', 'src/ui/screens/ChooseImage'],
  ['search-exercises', 'Buscar exercícios', ['default', 'selected', 'loading', 'not-found', 'create', 'edit', 'delete'], 'implementada', 'src/ui/screens/SearchExercises'],
  ['workout-session', 'Sessão de treino', ['default', 'resting', 'loading', 'empty', 'exit'], 'implementada', 'src/ui/screens/WorkoutSession'],
  ['profile', 'Perfil', ['default'], 'implementada', 'src/app/(application)/(tabs)/profile.tsx'],
  ['_modelo', 'Modelo de tela nova', ['default', 'loading', 'empty', 'error'], 'modelo'],
];
