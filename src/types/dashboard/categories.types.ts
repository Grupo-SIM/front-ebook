export interface CategoryColor {
  name: string
  color: string
  bgColor: string
  textColor: string
}

// Efeito glass: fundo translúcido + blur + borda sutil da mesma cor.
// Classes escritas por extenso para o Tailwind detectar (não montar dinamicamente).
const GLASS = 'backdrop-blur-md ring-1 ring-inset shadow-sm'

const c = (name: string, color: string, bgColor: string, textColor: string): CategoryColor => ({
  name,
  color,
  bgColor: `${GLASS} ${bgColor}`,
  textColor
})

export const categoryColors: Record<string, CategoryColor> = {
  // Saúde / bem-estar → azul
  'Saúde': c('Saúde', 'blue', 'bg-blue-500/25 ring-blue-400/50', 'text-blue-700 dark:text-blue-200'),
  'Bem-estar': c('Bem-estar', 'sky', 'bg-sky-500/25 ring-sky-400/50', 'text-sky-700 dark:text-sky-200'),

  // Amor → rosa
  'Romance': c('Romance', 'pink', 'bg-pink-500/25 ring-pink-400/50', 'text-pink-700 dark:text-pink-200'),
  'Poesia': c('Poesia', 'rose', 'bg-rose-500/25 ring-rose-400/50', 'text-rose-700 dark:text-rose-200'),
  'Infantil': c('Infantil', 'pink', 'bg-pink-400/25 ring-pink-300/50', 'text-pink-700 dark:text-pink-200'),
  'Lifestyle': c('Lifestyle', 'rose', 'bg-rose-500/25 ring-rose-400/50', 'text-rose-700 dark:text-rose-200'),

  // Dinheiro → verde
  'Finanças': c('Finanças', 'green', 'bg-green-500/25 ring-green-400/50', 'text-green-700 dark:text-green-200'),
  'Economia': c('Economia', 'emerald', 'bg-emerald-500/25 ring-emerald-400/50', 'text-emerald-700 dark:text-emerald-200'),

  // Negócios / carreira → índigo
  'Negócios': c('Negócios', 'indigo', 'bg-indigo-500/25 ring-indigo-400/50', 'text-indigo-700 dark:text-indigo-200'),
  'Profissional': c('Profissional', 'indigo', 'bg-indigo-500/25 ring-indigo-400/50', 'text-indigo-700 dark:text-indigo-200'),
  'Marketing': c('Marketing', 'orange', 'bg-orange-500/25 ring-orange-400/50', 'text-orange-700 dark:text-orange-200'),

  // Educação / conhecimento → amarelo
  'Educação': c('Educação', 'amber', 'bg-amber-400/25 ring-amber-300/50', 'text-amber-700 dark:text-amber-200'),
  'Acadêmico': c('Acadêmico', 'yellow', 'bg-yellow-400/25 ring-yellow-300/50', 'text-yellow-700 dark:text-yellow-200'),

  // Espiritualidade → violeta
  'Religião': c('Religião', 'violet', 'bg-violet-500/25 ring-violet-400/50', 'text-violet-700 dark:text-violet-200'),
  'Espiritualidade': c('Espiritualidade', 'violet', 'bg-violet-500/25 ring-violet-400/50', 'text-violet-700 dark:text-violet-200'),

  // Tecnologia → ciano
  'Tecnologia': c('Tecnologia', 'cyan', 'bg-cyan-500/25 ring-cyan-400/50', 'text-cyan-700 dark:text-cyan-200'),
  'Programação': c('Programação', 'sky', 'bg-sky-500/25 ring-sky-400/50', 'text-sky-700 dark:text-sky-200'),
  'Ciência': c('Ciência', 'teal', 'bg-teal-500/25 ring-teal-400/50', 'text-teal-700 dark:text-teal-200'),
  'Ficção Científica': c('Ficção Científica', 'cyan', 'bg-cyan-500/25 ring-cyan-400/50', 'text-cyan-700 dark:text-cyan-200'),

  // Mente / desenvolvimento pessoal
  'Psicologia': c('Psicologia', 'purple', 'bg-purple-500/25 ring-purple-400/50', 'text-purple-700 dark:text-purple-200'),
  'Autoajuda': c('Autoajuda', 'orange', 'bg-orange-500/25 ring-orange-400/50', 'text-orange-700 dark:text-orange-200'),
  'Desenvolvimento Pessoal': c('Desenvolvimento Pessoal', 'orange', 'bg-orange-500/25 ring-orange-400/50', 'text-orange-700 dark:text-orange-200'),
  'Filosofia': c('Filosofia', 'slate', 'bg-slate-400/25 ring-slate-300/50', 'text-slate-700 dark:text-slate-200'),

  // Humanidades
  'História': c('História', 'amber', 'bg-amber-600/25 ring-amber-500/50', 'text-amber-800 dark:text-amber-200'),
  'Biografia': c('Biografia', 'stone', 'bg-stone-400/25 ring-stone-300/50', 'text-stone-700 dark:text-stone-200'),
  'Literatura': c('Literatura', 'amber', 'bg-amber-700/25 ring-amber-600/50', 'text-amber-800 dark:text-amber-200'),
  'Política': c('Política', 'slate', 'bg-slate-500/25 ring-slate-400/50', 'text-slate-700 dark:text-slate-200'),

  // Ficção / gêneros
  'Ficção': c('Ficção', 'fuchsia', 'bg-fuchsia-500/25 ring-fuchsia-400/50', 'text-fuchsia-700 dark:text-fuchsia-200'),
  'Fantasia': c('Fantasia', 'purple', 'bg-purple-500/25 ring-purple-400/50', 'text-purple-700 dark:text-purple-200'),
  'Drama': c('Drama', 'zinc', 'bg-zinc-400/25 ring-zinc-300/50', 'text-zinc-700 dark:text-zinc-200'),
  'Comédia': c('Comédia', 'yellow', 'bg-yellow-400/25 ring-yellow-300/50', 'text-yellow-700 dark:text-yellow-200'),
  'Terror': c('Terror', 'red', 'bg-red-600/25 ring-red-500/50', 'text-red-700 dark:text-red-200'),
  'Mistério': c('Mistério', 'neutral', 'bg-neutral-400/25 ring-neutral-300/50', 'text-neutral-700 dark:text-neutral-200'),
  'Aventura': c('Aventura', 'emerald', 'bg-emerald-500/25 ring-emerald-400/50', 'text-emerald-700 dark:text-emerald-200'),
  'Juvenil': c('Juvenil', 'sky', 'bg-sky-500/25 ring-sky-400/50', 'text-sky-700 dark:text-sky-200'),

  // Lazer
  'Arte': c('Arte', 'fuchsia', 'bg-fuchsia-500/25 ring-fuchsia-400/50', 'text-fuchsia-700 dark:text-fuchsia-200'),
  'Esportes': c('Esportes', 'lime', 'bg-lime-500/25 ring-lime-400/50', 'text-lime-700 dark:text-lime-200'),
  'Viagem': c('Viagem', 'sky', 'bg-sky-500/25 ring-sky-400/50', 'text-sky-700 dark:text-sky-200'),
  'Culinária': c('Culinária', 'orange', 'bg-orange-500/25 ring-orange-400/50', 'text-orange-700 dark:text-orange-200'),
  'Hobby': c('Hobby', 'teal', 'bg-teal-500/25 ring-teal-400/50', 'text-teal-700 dark:text-teal-200')
}

const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

const normalizedCategoryColors: Record<string, CategoryColor> = Object.fromEntries(
  Object.entries(categoryColors).map(([key, value]) => [normalize(key), value])
)

export const getCategoryStyle = (category: string): CategoryColor => {
  return categoryColors[category] || normalizedCategoryColors[normalize(category ?? '')] ||
    c(category, 'gray', 'bg-gray-400/25 ring-gray-300/50', 'text-gray-700 dark:text-gray-200')
}
