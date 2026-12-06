import { request, query } from '../../shared/infrastructure/http'
import type { Band, BandDraft, MusicCatalog } from '../domain/models'
export const bandsApi = {
  catalog: (signal?: AbortSignal) => request<MusicCatalog>('/bands/catalog', { signal }),
  list: (offset = 0, signal?: AbortSignal) =>
    request<{ items: Band[]; offset: number; limit: number }>(
      '/bands' + query({ offset, limit: 20 }),
      { signal },
    ),
  find: (id: string, signal?: AbortSignal) =>
    request<Band>('/bands/' + encodeURIComponent(id), { signal }),
  mine: () => request<Band | null>('/bands/mine'),
  create: (details: BandDraft, role: string) =>
    request<Band>('/bands', { method: 'POST', body: { details, role } }),
  edit: (band: Band, details: BandDraft) =>
    request<Band>(`/bands/${band.id}`, { method: 'PUT', body: { details, version: band.version } }),
  join: (band: Band, role: string) =>
    request<Band>(`/bands/${band.id}/requests`, {
      method: 'POST',
      body: { role, version: band.version },
    }),
  review: (band: Band, id: string, accept: boolean) =>
    request<Band>(`/bands/${band.id}/requests/${id}/review`, {
      method: 'POST',
      body: { accept, version: band.version },
    }),
  leave: (band: Band) =>
    request<void>(`/bands/${band.id}/membership?version=${band.version}`, { method: 'DELETE' }),
  remove: (band: Band) =>
    request<void>(`/bands/${band.id}?version=${band.version}`, { method: 'DELETE' }),
}
