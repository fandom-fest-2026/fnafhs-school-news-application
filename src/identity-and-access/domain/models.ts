export interface Actor {
  userId: string
  email?: string
  canReview: boolean
  canManageCommunity: boolean
}
export interface SessionTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType: string
}
