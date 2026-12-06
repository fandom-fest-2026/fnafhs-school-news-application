<script setup lang="ts">
import { computed, ref } from 'vue'
import { christmasGallery } from '../infrastructure/specials-api'
import type { GalleryMedia, Gallery } from '../domain/models'
import { useRemote } from '../../shared/application/useRemote'
import { safeLink } from '../../shared/infrastructure/http'
import LoadState from '../../shared/interfaces/LoadState.vue'
import AppDialog from '../../shared/interfaces/AppDialog.vue'
const { data, loading, error, reload } = useRemote<Gallery | null>(
  (signal) => christmasGallery(signal),
  null,
)
const category = ref(''),
  mode = ref<'photos' | 'videos'>('photos'),
  selected = ref<GalleryMedia | null>(null)
const media = computed(() => data.value?.[mode.value] || [])
const categories = computed(() => [...new Set(media.value.map((item) => item.category))])
const filtered = computed(() =>
  media.value.filter((item) => !category.value || item.category === category.value),
)
</script>
<template>
  <section class="page christmas-page">
    <span class="eyebrow">Recuerdos para compartir</span>
    <h1>Una Navidad<br /><em>muy FNAFHS.</em></h1>
    <p class="lead">Personajes, encuentros y momentos que hacen especial a nuestra comunidad.</p>
    <LoadState :loading="loading" :error="error" @retry="reload"
      ><div class="chips">
        <button
          :class="{ selected: mode === 'photos' }"
          @click="
            mode = 'photos'
            category = ''
          "
        >
          Galería de fotos</button
        ><button
          :class="{ selected: mode === 'videos' }"
          @click="
            mode = 'videos'
            category = ''
          "
        >
          Videos de la comunidad
        </button>
      </div>
      <label class="gallery-filter"
        >Explorar por categoría<select v-model="category">
          <option value="">Todas las categorías</option>
          <option v-for="item in categories" :key="item">{{ item }}</option>
        </select></label
      >
      <div class="grid three gallery-grid">
        <button
          v-for="(item, index) in filtered"
          :key="item.url"
          class="paper gallery-card"
          @click="selected = item"
        >
          <img
            v-if="mode === 'photos'"
            :src="safeLink(item.url)"
            :alt="item.category + ' · Imagen ' + (index + 1)"
            loading="lazy"
            referrerpolicy="no-referrer"
          /><span v-else class="video-cover" aria-hidden="true">▷</span
          ><span class="card-kicker">{{ item.category }}</span
          ><strong>{{ mode === 'photos' ? 'Ver imagen' : 'Reproducir video' }} ↗</strong>
        </button>
      </div>
      <AppDialog v-if="selected" :title="selected.category" @request-close="selected = null"
        ><div class="lightbox">
          <img
            v-if="mode === 'photos'"
            :src="safeLink(selected.url)"
            :alt="selected.category"
            referrerpolicy="no-referrer"
          /><video v-else :src="safeLink(selected.url)" controls playsinline preload="metadata" /><a
            :href="safeLink(selected.url)"
            class="button"
            target="_blank"
            rel="noopener noreferrer"
            >Abrir archivo original ↗</a
          >
        </div></AppDialog
      ></LoadState
    >
  </section>
</template>
