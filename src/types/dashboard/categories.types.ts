export interface CategoryColor {
  name: string
  color: string
  bgColor: string
  textColor: string
}

export const categoryColors: Record<string, CategoryColor> = {
  'Programação': {
    name: 'Programação',
    color: 'blue',
    bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    textColor: 'text-blue-800 dark:text-blue-300'
  },
  'Finanças': {
    name: 'Finanças',
    color: 'green',
    bgColor: 'bg-green-100 dark:bg-green-900/20',
    textColor: 'text-green-800 dark:text-green-300'
  },
  'Autoajuda': {
    name: 'Autoajuda',
    color: 'purple',
    bgColor: 'bg-purple-100 dark:bg-purple-900/20',
    textColor: 'text-purple-800 dark:text-purple-300'
  },
  'História': {
    name: 'História',
    color: 'amber',
    bgColor: 'bg-amber-100 dark:bg-amber-900/20',
    textColor: 'text-amber-800 dark:text-amber-300'
  },
  'Negócios': {
    name: 'Negócios',
    color: 'indigo',
    bgColor: 'bg-indigo-100 dark:bg-indigo-900/20',
    textColor: 'text-indigo-800 dark:text-indigo-300'
  },
  'Psicologia': {
    name: 'Psicologia',
    color: 'pink',
    bgColor: 'bg-pink-100 dark:bg-pink-900/20',
    textColor: 'text-pink-800 dark:text-pink-300'
  },
  'Ciência': {
    name: 'Ciência',
    color: 'cyan',
    bgColor: 'bg-cyan-100 dark:bg-cyan-900/20',
    textColor: 'text-cyan-800 dark:text-cyan-300'
  },
  'Romance': {
    name: 'Romance',
    color: 'rose',
    bgColor: 'bg-rose-100 dark:bg-rose-900/20',
    textColor: 'text-rose-800 dark:text-rose-300'
  },
  'Ficção': {
    name: 'Ficção',
    color: 'violet',
    bgColor: 'bg-violet-100 dark:bg-violet-900/20',
    textColor: 'text-violet-800 dark:text-violet-300'
  },
  'Biografia': {
    name: 'Biografia',
    color: 'orange',
    bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    textColor: 'text-orange-800 dark:text-orange-300'
  },
  'Educação': {
    name: 'Educação',
    color: 'emerald',
    bgColor: 'bg-emerald-100 dark:bg-emerald-900/20',
    textColor: 'text-emerald-800 dark:text-emerald-300'
  },
  'Arte': {
    name: 'Arte',
    color: 'fuchsia',
    bgColor: 'bg-fuchsia-100 dark:bg-fuchsia-900/20',
    textColor: 'text-fuchsia-800 dark:text-fuchsia-300'
  }
}

export const getCategoryStyle = (category: string): CategoryColor => {
  return categoryColors[category] || {
    name: category,
    color: 'gray',
    bgColor: 'bg-gray-100 dark:bg-gray-900/20',
    textColor: 'text-gray-800 dark:text-gray-300'
  }
}
