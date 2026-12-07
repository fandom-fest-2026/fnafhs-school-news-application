import { request } from '../../shared/infrastructure/http'
import type { Gallery } from '../domain/models'
import type { SeasonalAvailability } from '../domain/availability'
export const christmasAvailability = (signal?: AbortSignal) =>
  request<SeasonalAvailability>('/specials/christmas/status', { signal })
export const christmasGallery = (signal?: AbortSignal) =>
  request<Gallery>('/specials/christmas', { signal })
