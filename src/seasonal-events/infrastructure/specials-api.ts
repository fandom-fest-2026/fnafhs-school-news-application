import { request } from '../../shared/infrastructure/http'
import type { Gallery } from '../domain/models'
export const christmasGallery = (signal?: AbortSignal) =>
  request<Gallery>('/specials/christmas', { signal })
