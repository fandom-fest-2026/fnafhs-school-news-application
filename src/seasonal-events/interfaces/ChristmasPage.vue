<script setup lang="ts">
import { computed } from 'vue'
import { useRemote } from '../../shared/application/useRemote'
import { christmasAvailability } from '../infrastructure/specials-api'
import type { SeasonalAvailability } from '../domain/availability'
import ChristmasGallery from './ChristmasGallery.vue'

const availability = useRemote<SeasonalAvailability | null>(
  (signal) => christmasAvailability(signal),
  null,
)
// Fail closed: only an explicit, successful false unlocks the gallery.
const available = computed(
  () =>
    !availability.loading.value &&
    !availability.error.value &&
    availability.data.value?.isLocked === false,
)
</script>
<template>
  <ChristmasGallery v-if="available" />
  <section
    v-else
    class="page christmas-page christmas-locked"
    aria-labelledby="christmas-locked-title"
  >
    <span class="eyebrow">Especial de Navidad</span>
    <div class="christmas-lock-emblem" aria-hidden="true">
      <svg viewBox="0 0 100 120" fill="none">
        <path
          d="M25 51V32a25 25 0 0 1 50 0v19"
          stroke="currentColor"
          stroke-width="9"
          stroke-linecap="round"
        />
        <rect x="12" y="49" width="76" height="60" rx="14" fill="currentColor" />
        <circle cx="50" cy="74" r="7" fill="#241047" />
        <path d="M50 78v12" stroke="#241047" stroke-width="6" stroke-linecap="round" />
      </svg>
    </div>
    <h1 id="christmas-locked-title">Una sorpresa<br /><em>bajo llave.</em></h1>
    <p class="lead">
      {{
        availability.data.value?.message ||
        'Estamos preparando el especial de Navidad. Vuelve más adelante.'
      }}
    </p>
    <p class="christmas-lock-note">El contenido todavía no está disponible.</p>
    <p v-if="availability.error.value" class="small-text" role="status">
      No pudimos comprobar la disponibilidad. El contenido permanece bloqueado.
    </p>
    <button v-if="availability.error.value" class="button quiet" @click="availability.reload">
      Volver a comprobar
    </button>
    <RouterLink class="button yellow" to="/colegio">Volver al colegio ↗</RouterLink>
  </section>
</template>
<style scoped>
.christmas-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  text-align: center;
}
.christmas-lock-emblem {
  width: 125px;
  height: 150px;
  color: var(--christmas-gold);
  margin: 12px auto 26px;
  filter: drop-shadow(0 0 25px #f7d98b40);
}
.christmas-lock-emblem svg {
  width: 100%;
  height: 100%;
}
.christmas-locked h1 {
  font-size: clamp(48px, 6vw, 78px);
}
.christmas-locked .lead {
  max-width: 610px;
}
.christmas-lock-note {
  color: var(--muted);
  font-size: 14px;
}
.christmas-locked .button {
  margin-top: 15px;
}
</style>
