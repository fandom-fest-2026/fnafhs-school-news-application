export interface MusicalRole {
  key: string
  icon: string
  name: string
}
export interface RoleFamily {
  key: string
  name: string
  roles: MusicalRole[]
}
export interface MusicCatalog {
  families: RoleFamily[]
  genres: string[]
}
export interface BandDraft {
  name: string
  description: string
  genre: string
  socialUrl?: string
  avatarUrl?: string
  maxMembers: number
  isOpen: boolean
  seeking: string[]
}
export interface Band extends BandDraft {
  id: string
  leaderId: string
  members: { userId: string; role: string; joinedAt: string }[]
  requests: { id: string; userId: string; role: string; status: string }[]
  createdAt: string
  version: number
}
