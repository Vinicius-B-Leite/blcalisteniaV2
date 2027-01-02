// Registro das telas: [arquivo em screens/, título, estados, status, caminho no app].
// status: 'rascunho' (desenhando) → 'aprovada' (falta implementar) → 'implementada' (já está no app).
// Tela nova entra aqui; o caminho no app só é necessário quando virar 'implementada'.
window.SCREENS = [
  ['onboarding', 'Onboarding', ['default'], 'implementada', 'src/ui/screens/Onboarding'],
  ['home', 'Home', ['no-workout', 'not-started', 'in-progress', 'finished', 'loading', 'no-name', 'long-name'], 'implementada', 'src/ui/screens/Home'],
  ['article', 'Artigo do Blog', ['default', 'rest', 'progress', 'not-found'], 'implementada', 'src/ui/screens/Article'],
  ['workout-list', 'Meus treinos', ['default', 'empty', 'loading', 'no-results', 'create', 'delete'], 'implementada', 'src/ui/screens/WorkoutList'],
  ['workout-detail', 'Detalhes do treino', ['default', 'empty', 'loading', 'add-exercise', 'add-saving', 'add-error', 'add-duplicate', 'edit-exercise', 'rest-limit', 'delete-exercise', 'edit-workout'], 'implementada', 'src/ui/screens/WorkoutDetail'],
  ['choose-image', 'Escolha imagem', ['default'], 'implementada', 'src/ui/screens/ChooseImage'],
  ['search-exercises', 'Buscar exercícios', ['default', 'selected', 'loading', 'not-found', 'create', 'edit', 'delete', 'delete-one-workout', 'delete-many-workouts', 'delete-searching', 'delete-unknown'], 'implementada', 'src/ui/screens/SearchExercises'],
  ['workout-session-v2', 'Sessão de treino', ['default', 'hint', 'resting', 'keyboard', 'swiping', 'pending-sets', 'loading', 'empty', 'exit', 'finish', 'finish-error'], 'implementada', 'src/ui/screens/WorkoutSession'],
  ['history', 'Histórico', ['today-not-started', 'today-incomplete', 'today-complete', 'today-unplanned', 'past-complete', 'past-incomplete', 'past-missed', 'past-unplanned', 'two-workouts', 'month-picker', 'first-month', 'loading', 'error'], 'implementada', 'src/ui/screens/History'],
  ['profile', 'Perfil', ['default', 'no-name', 'long-name', 'exit', 'exiting', 'exit-error'], 'implementada', 'src/ui/screens/Profile'],
  ['edit-profile', 'Editar perfil', ['default', 'no-name', 'changed', 'saving', 'save-error'], 'implementada', 'src/ui/screens/EditProfile'],
  ['maintenance', 'Manutenção', ['default'], 'aprovada'],
  // versão desktop: arquivos "desktop-*", na alternância Desktop do index.html
  ['desktop-onboarding', 'Onboarding · desktop', ['default'], 'rascunho'],
  ['desktop-home', 'Home · desktop', ['default'], 'rascunho'],
  ['desktop-workout-list', 'Meus treinos · desktop', ['default', 'empty', 'loading', 'no-results', 'create', 'delete'], 'rascunho'],
  ['desktop-workout-detail', 'Detalhes do treino · desktop', ['default', 'empty', 'loading', 'add-exercise', 'edit-exercise', 'delete-exercise', 'edit-workout'], 'rascunho'],
  ['desktop-choose-image', 'Escolha imagem · desktop', ['default'], 'rascunho'],
  ['desktop-search-exercises', 'Buscar exercícios · desktop', ['default', 'selected', 'loading', 'not-found', 'create', 'edit', 'delete', 'delete-one-workout', 'delete-many-workouts', 'delete-searching', 'delete-unknown'], 'rascunho'],
  ['desktop-workout-session', 'Sessão de treino · desktop', ['default', 'resting', 'loading', 'empty', 'exit'], 'rascunho'],
  ['desktop-profile', 'Perfil · desktop', ['default'], 'rascunho'],
  ['desktop-maintenance', 'Manutenção · desktop', ['default'], 'aprovada'],
  ['_modelo', 'Modelo de tela nova', ['default', 'loading', 'empty', 'error'], 'modelo'],
];
