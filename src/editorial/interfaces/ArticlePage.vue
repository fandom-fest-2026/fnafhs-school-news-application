<script setup lang="ts">
import { useRoute } from 'vue-router'
import { editorialApi } from '../infrastructure/editorial-api'
import { categories } from '../domain/models'
import type { Article } from '../domain/models'
import { useRemote } from '../../shared/application/useRemote'
import { safeLink } from '../../shared/infrastructure/http'
import { session } from '../../identity-and-access/application/session'
import LoadState from '../../shared/interfaces/LoadState.vue'
const route = useRoute()
const { data, loading, error, reload } = useRemote<Article | null>(
  (signal) => editorialApi.find(String(route.params.id), signal),
  null,
  () => [route.params.id, session.actor?.userId],
)
</script>
<template>
  <section class="page narrow">
    <RouterLink class="text-link" to="/periodico">← Volver al periódico</RouterLink
    ><LoadState :loading="loading" :error="error" @retry="reload"
      ><article v-if="data" class="paper prose article-detail">
        <span class="pill">{{ categories[data.category] }}</span>
        <p class="card-kicker">
          {{ data.editionDate }} ·
          {{
            data.status === 'published'
              ? 'Publicado'
              : data.status === 'pending'
                ? 'En revisión'
                : 'Rechazado'
          }}
        </p>
        <h1>{{ data.title }}</h1>
        <p v-if="data.subtitle" class="lead">{{ data.subtitle }}</p>
        <img
          v-if="safeLink(data.imageUrl)"
          class="detail-image"
          :src="safeLink(data.imageUrl)"
          alt="Imagen de la publicación"
          referrerpolicy="no-referrer"
        />
        <div class="article-content">{{ data.content }}</div>
        <a
          v-if="safeLink(data.videoUrl)"
          class="text-link"
          :href="safeLink(data.videoUrl)"
          target="_blank"
          rel="noopener noreferrer"
          >Ver video de esta historia ↗</a
        >
      </article></LoadState
    >
  </section>
</template>
