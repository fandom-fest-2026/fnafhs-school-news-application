export interface Character {
  key: string
  name: string
  alias: string
  description: string
  image: string
}
export interface House {
  key: string
  slug: string
  name: string
  tagline: string
  description: string
  color: string
  image: string
  characters: Character[]
}
export interface Profile {
  id: string
  displayName: string
  bio: string
  avatarUrl?: string | null
  socialUrl?: string | null
  websiteUrl?: string | null
  houseKeys: string[]
  favoriteCharacterKey?: string | null
}
export interface VersionedProfile {
  profile: Profile
  version: number
}
