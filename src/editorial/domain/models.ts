export const categories = {
  noticia: 'Noticias',
  rumor: 'Rumores',
  entrevista: 'Entrevistas',
  evento: 'Eventos',
  aviso: 'Avisos',
  carta: 'Cartas',
  batalla: 'Batallas de canto',
  ship: 'Ships',
} as const
export const days = {
  lunes: 'Lunes',
  martes: 'Martes',
  miercoles: 'Miércoles',
  jueves: 'Jueves',
  viernes: 'Viernes',
  sabado: 'Sábado',
  domingo: 'Domingo',
} as const
export interface Article {
  id: string
  authorId: string
  title: string
  subtitle?: string
  content: string
  category: keyof typeof categories
  dayOfWeek: keyof typeof days
  editionDate: string
  status: 'pending' | 'published' | 'rejected'
  createdAt: string
  imageUrl?: string
  videoUrl?: string
}
export interface ArticleInput {
  title: string
  subtitle?: string
  content: string
  category: string
  dayOfWeek: string
  editionDate: string
}
export interface ArticlePage {
  items: Article[]
  total: number
  offset: number
  limit: number
}
