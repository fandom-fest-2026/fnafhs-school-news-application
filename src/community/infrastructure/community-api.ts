import { request } from '../../shared/infrastructure/http'
import type { House, Profile, VersionedProfile } from '../domain/models'
export const communityApi = {
  houses: (signal?: AbortSignal) => request<House[]>('/community/houses', { signal }),
  mine: (signal?: AbortSignal) => request<VersionedProfile>('/community/me', { signal }),
  save: ({ id: _id, ...profile }: Profile, version: number) =>
    request<VersionedProfile>('/community/me', { method: 'PUT', body: { ...profile, version } }),
}
