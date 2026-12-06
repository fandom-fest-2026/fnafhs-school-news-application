<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { editorialApi } from '../infrastructure/editorial-api'
import { useRemote } from '../../shared/application/useRemote'
import { errorMessage } from '../../shared/infrastructure/http'
import { session } from '../../identity-and-access/application/session'
import LoadState from '../../shared/interfaces/LoadState.vue'
const route = useRoute(),
  reviewing = computed(() => route.path === '/revision'),
  offset = ref(0),
  busy = ref(false),
  message = ref('')
const { data, loading, error, reload } = useRemote(
  (signal) =>
    reviewing.value
      ? editorialApi.pending(offset.value, signal)
      : editorialApi.mine(offset.value, signal),
  { items: [], total: 0, offset: 0, limit: 20 },
  () => [reviewing.value, offset.value, session.actor?.userId],
)
async function review(id: string, decision: string) {
  if (
    !window.confirm(
      decision === 'approved'
        ? '¿Publicar esta historia en el periódico?'
        : '¿Rechazar esta publicación?',
    )
  )
    return
  busy.value = true
  message.value = ''
  try {
    await editorialApi.review(id, decision)
    await reload()
  } catch (cause) {
    message.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <section class="page">
    <span class="eyebrow">El taller editorial</span>
    <h1>{{ reviewing ? 'Historias por revisar' : 'Mis publicaciones' }}</h1>
    <div class="actions">
      <RouterLink class="button yellow" to="/colabora">Nueva publicación ↗</RouterLink
      ><RouterLink
        v-if="session.actor?.canReview"
        class="button quiet"
        :to="reviewing ? '/mis-publicaciones' : '/revision'"
        >{{ reviewing ? 'Mis publicaciones' : 'Abrir cola de revisión' }}</RouterLink
      >
    </div>
    <p v-if="message" class="notice error" role="alert">{{ message }}</p>
    <LoadState :loading="loading" :error="error" @retry="reload"
      ><div v-if="!data.items.length" class="paper empty">
        <h2>{{ reviewing ? 'Todo al día' : 'Tu próxima historia empieza aquí' }}</h2>
        <p>
          {{
            reviewing
              ? 'No hay publicaciones pendientes de revisión.'
              : 'Las historias que envíes aparecerán en esta sección.'
          }}
        </p>
      </div>
      <div v-else class="list">
        <article v-for="article in data.items" :key="article.id" class="paper manage-row">
          <div>
            <span class="pill">{{
              article.status === 'pending'
                ? 'En revisión'
                : article.status === 'published'
                  ? 'Publicado'
                  : 'Rechazado'
            }}</span>
            <h3>
              <RouterLink :to="'/publicaciones/' + article.id">{{ article.title }}</RouterLink>
            </h3>
            <p>{{ article.content.slice(0, 200) }}</p>
          </div>
          <div v-if="reviewing" class="actions">
            <button class="button" :disabled="busy" @click="review(article.id, 'approved')">
              Publicar</button
            ><button
              class="button outline"
              :disabled="busy"
              @click="review(article.id, 'rejected')"
            >
              Rechazar
            </button>
          </div>
        </article>
      </div>
      <div class="pagination">
        <button
          class="button quiet"
          :disabled="offset === 0"
          @click="offset = Math.max(0, offset - 20)"
        >
          ← Anterior</button
        ><span>{{ data.total }} publicaciones</span
        ><button class="button quiet" :disabled="offset + 20 >= data.total" @click="offset += 20">
          Siguiente →
        </button>
      </div></LoadState
    >
  </section>
</template>
