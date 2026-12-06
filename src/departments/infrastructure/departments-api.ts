import { request, query } from '../../shared/infrastructure/http'
import type { Department, Membership } from '../domain/models'
export const departmentsApi = {
  list: (signal?: AbortSignal) => request<Department[]>('/departments', { signal }),
  mine: (slug: string, signal?: AbortSignal) =>
    request<Membership | null>(`/departments/${encodeURIComponent(slug)}/membership`, { signal }),
  join: (slug: string, version: number) =>
    request<Membership>(`/departments/${slug}/membership`, { method: 'POST', body: { version } }),
  leave: (slug: string, version: number) =>
    request<void>(`/departments/${slug}/membership?version=${version}`, { method: 'DELETE' }),
  requests: (slug: string, offset = 0) =>
    request<Membership[]>(`/departments/${slug}/requests` + query({ offset })),
  review: (slug: string, membership: Membership, accept: boolean) =>
    request<Membership>(`/departments/${slug}/memberships/${membership.membership.userId}/review`, {
      method: 'POST',
      body: { accept, version: membership.version },
    }),
}
