export interface Department {
  slug: string
  legacyView: string
  name: string
  icon: string
  description: string
  areas: string[]
  joinMode: 'request' | 'admin_only'
}
export interface Membership {
  membership: {
    userId: string
    departmentSlug: string
    status: 'pending' | 'active' | 'rejected' | 'left'
    requestedAt: string
  }
  version: number
}
