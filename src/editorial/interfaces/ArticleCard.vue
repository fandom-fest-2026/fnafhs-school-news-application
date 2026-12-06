<script setup lang="ts">
import { categories, days } from '../domain/models'
import type { Article } from '../domain/models'
import { safeLink } from '../../shared/infrastructure/http'
defineProps<{ article: Article }>()
</script>
<template>
  <article class="paper article-card">
    <RouterLink
      :to="'/publicaciones/' + article.id"
      class="article-cover"
      :aria-label="article.title"
      ><img
        v-if="safeLink(article.imageUrl)"
        :src="safeLink(article.imageUrl)"
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
      /><span v-else aria-hidden="true">{{
        article.category === 'carta' ? '✉' : article.category === 'batalla' ? '♫' : '✦'
      }}</span
      ><b class="pill">{{ categories[article.category] || article.category }}</b></RouterLink
    >
    <div class="article-card-body">
      <p class="card-kicker">{{ days[article.dayOfWeek] }} · {{ article.editionDate }}</p>
      <h3>
        <RouterLink :to="'/publicaciones/' + article.id">{{ article.title }}</RouterLink>
      </h3>
      <p>{{ article.subtitle || article.content.slice(0, 140) }}</p>
      <RouterLink class="text-link" :to="'/publicaciones/' + article.id"
        >Leer historia ↗</RouterLink
      >
    </div>
  </article>
</template>
