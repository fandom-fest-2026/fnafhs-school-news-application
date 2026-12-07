<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bandsApi } from '../infrastructure/bands-api'
import { useRemote } from '../../shared/application/useRemote'
import { safeLink } from '../../shared/infrastructure/http'
import { session } from '../../identity-and-access/application/session'
import type { Band } from '../domain/models'
import LoadState from '../../shared/interfaces/LoadState.vue'
import BandForm from './BandForm.vue'
const router = useRouter(),
  offset = ref(0),
  search = ref(''),
  recruiting = ref(false),
  showForm = ref(false)
const catalog = useRemote((signal) => bandsApi.catalog(signal), { families: [], genres: [] })
const bands = useRemote(
  (signal) => bandsApi.list(offset.value, signal),
  { items: [], offset: 0, limit: 20 },
  () => [offset.value, session.actor?.userId],
)
const filtered = computed(() =>
  bands.data.value.items.filter(
    (b) =>
      (!recruiting.value || (b.isOpen && b.members.length < b.maxMembers)) &&
      (b.name + ' ' + b.genre)
        .toLocaleLowerCase('es')
        .includes(search.value.toLocaleLowerCase('es')),
  ),
)
function create() {
  if (!session.actor) void router.push({ path: '/entrar', query: { next: '/bandas' } })
  else showForm.value = true
}
function saved(band: Band) {
  showForm.value = false
  void router.push('/bandas/' + band.id)
}
function reloadBands() {
  void bands.reload()
  void catalog.reload()
}
</script>
<template>
  <section class="page">
    <div class="section-heading">
      <div>
        <span class="eyebrow">Distintas voces, un mismo escenario</span>
        <h1>Bandas<br /><em>escolares.</em></h1>
        <p>Encuentra tu sonido. Crea una banda o solicita unirte a una que esté reclutando.</p>
      </div>
      <button
        class="button yellow"
        :disabled="catalog.loading.value || !!catalog.error.value"
        @click="create"
      >
        Crear mi banda ↗
      </button>
    </div>
    <div class="filter-bar">
      <label class="grow"
        >Buscar en esta página<input v-model="search" placeholder="Nombre o género" /></label
      ><label class="check-label"
        ><input v-model="recruiting" type="checkbox" />Solo bandas que reclutan</label
      >
    </div>
    <LoadState
      :loading="bands.loading.value || catalog.loading.value"
      :error="bands.error.value || catalog.error.value"
      @retry="reloadBands"
      ><div v-if="filtered.length" class="grid three">
        <RouterLink
          v-for="band in filtered"
          :key="band.id"
          :to="'/bandas/' + band.id"
          class="paper band-card"
          ><div class="band-cover">
            <img
              v-if="safeLink(band.avatarUrl)"
              :src="safeLink(band.avatarUrl)"
              alt=""
              loading="lazy"
              referrerpolicy="no-referrer"
            /><span v-else>♫</span
            ><b
              class="pill"
              :class="{ 'is-closed': !band.isOpen || band.members.length >= band.maxMembers }"
              >{{
                band.isOpen && band.members.length < band.maxMembers
                  ? 'Reclutando'
                  : 'Completa / cerrada'
              }}</b
            >
          </div>
          <div class="band-card-body">
            <span class="card-kicker"
              >{{ band.genre }} · {{ band.members.length }}/{{ band.maxMembers }} integrantes</span
            >
            <h2>{{ band.name }}</h2>
            <p>{{ band.description }}</p>
            <span class="text-link">Conocer banda ↗</span>
          </div></RouterLink
        >
      </div>
      <div v-else class="paper empty">
        <span class="empty-icon">♫</span>
        <h2>{{ search || recruiting ? 'Ninguna banda coincide' : 'El escenario está listo' }}</h2>
        <p>
          {{
            search || recruiting
              ? 'Prueba otro nombre o desactiva el filtro.'
              : 'Tu banda puede ser la primera en subir al escenario.'
          }}
        </p>
        <button class="button" @click="create">Crear mi banda</button>
      </div>
      <div class="pagination">
        <button
          class="button quiet"
          :disabled="offset === 0"
          @click="offset = Math.max(0, offset - 20)"
        >
          ← Anterior</button
        ><span>Página {{ Math.floor(offset / 20) + 1 }}</span
        ><button
          class="button quiet"
          :disabled="bands.data.value.items.length < 20"
          @click="offset += 20"
        >
          Siguiente →
        </button>
      </div></LoadState
    ><BandForm
      v-if="showForm"
      :catalog="catalog.data.value"
      @close="showForm = false"
      @saved="saved"
    />
  </section>
</template>
