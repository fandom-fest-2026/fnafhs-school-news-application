import { request } from '../../shared/infrastructure/http'
import type { Shop, ShopCatalog } from '../domain/models'

export const kioskApi = {
  shops: (signal?: AbortSignal) => request<Shop[]>('/kiosk/shops', { signal }),
  catalog: (slug: string, signal?: AbortSignal) =>
    request<ShopCatalog>('/kiosk/shops/' + encodeURIComponent(slug), { signal }),
}
