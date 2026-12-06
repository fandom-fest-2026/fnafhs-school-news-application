<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { categories, days } from '../domain/models'
import { editorialApi } from '../infrastructure/editorial-api'
import { useRemote } from '../../shared/application/useRemote'
import LoadState from '../../shared/interfaces/LoadState.vue'
import ArticleCard from './ArticleCard.vue'
const route = useRoute(),
  router = useRouter(),
  search = ref(String(route.query.q || ''))
const selected = computed(() => String(route.query.categoria || '')),
  offset = computed(() => Math.max(0, Number(route.query.offset) || 0))
const { data, loading, error, reload } = useRemote(
  (signal) =>
    editorialApi.feed(
      {
        category: selected.value,
        q: String(route.query.q || ''),
        day: String(route.query.dia || ''),
        date: String(route.query.fecha || ''),
        offset: offset.value,
        limit: 12,
      },
      signal,
    ),
  { items: [], total: 0, offset: 0, limit: 12 },
  () => route.fullPath,
)
function filter(key: string, value: string) {
  void router.push({
    path: '/periodico',
    query: { ...route.query, [key]: value || undefined, offset: undefined },
  })
}
</script>
<template>
  <section class="page">
    <div class="section-heading">
      <div>
        <span class="eyebrow">El archivo escolar</span>
        <h1>{{ categories[selected as keyof typeof categories] || 'Periódico escolar' }}</h1>
        <p>Historias, música y un poco de misterio. La voz del campus está aquí.</p>
      </div>
      <RouterLink class="button yellow" to="/colabora">Comparte tu historia ↗</RouterLink>
    </div>
    <div class="chips category-chips" aria-label="Filtrar por sección">
      <button :class="{ selected: !selected }" @click="filter('categoria', '')">
        Todas las historias</button
      ><button
        v-for="(label, key) in categories"
        :key="key"
        :class="{ selected: selected === key }"
        @click="filter('categoria', key)"
      >
        {{ label }}
      </button>
    </div>
    <form class="filter-bar" @submit.prevent="filter('q', search)">
      <label class="grow"
        >Buscar una historia
        <div class="input-action">
          <input v-model="search" placeholder="Título o contenido" maxlength="100" /><button
            class="button small"
            type="submit"
          >
            Buscar
          </button>
        </div></label
      ><label
        >Día de edición<select
          :value="String(route.query.dia || '')"
          @change="filter('dia', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Toda la semana</option>
          <option v-for="(label, key) in days" :key="key" :value="key">{{ label }}</option>
        </select></label
      ><label
        >Fecha<input
          type="date"
          :value="String(route.query.fecha || '')"
          @change="filter('fecha', ($event.target as HTMLInputElement).value)"
      /></label>
    </form>
    <LoadState :loading="loading" :error="error" @retry="reload"
      ><p class="results">
        {{ data.total }} {{ data.total === 1 ? 'historia encontrada' : 'historias encontradas' }}
      </p>
      <div v-if="data.items.length" class="grid three">
        <ArticleCard v-for="article in data.items" :key="article.id" :article="article" />
      </div>
      <div v-else class="paper empty">
        <span class="empty-icon">✉</span>
        <h2>Aún no hay historias por aquí</h2>
        <p>Prueba otros filtros o comparte la primera publicación.</p>
        <RouterLink class="button" to="/colabora">Contar una historia ↗</RouterLink>
      </div>
      <div class="pagination">
        <button
          class="button quiet"
          :disabled="offset === 0"
          @click="router.push({ query: { ...route.query, offset: Math.max(0, offset - 12) } })"
        >
          ← Anterior</button
        ><span
          >{{ Math.floor(offset / 12) + 1 }} / {{ Math.max(1, Math.ceil(data.total / 12)) }}</span
        ><button
          class="button quiet"
          :disabled="offset + 12 >= data.total"
          @click="router.push({ query: { ...route.query, offset: offset + 12 } })"
        >
          Siguiente →
        </button>
      </div></LoadState
    >
  </section>
</template>
