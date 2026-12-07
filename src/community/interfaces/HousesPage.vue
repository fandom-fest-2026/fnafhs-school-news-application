<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { communityApi } from '../infrastructure/community-api'
import { useRemote } from '../../shared/application/useRemote'
import { asset } from '../../shared/infrastructure/http'
import LoadState from '../../shared/interfaces/LoadState.vue'
const route = useRoute()
const { data, loading, error, reload } = useRemote((signal) => communityApi.houses(signal), [])
const house = computed(() => data.value.find((h) => h.slug === route.params.slug))
</script>
<template>
  <section class="page">
    <LoadState :loading="loading" :error="error" @retry="reload"
      ><template v-if="route.params.slug"
        ><RouterLink class="text-link" to="/equipos">← Todas las casas</RouterLink>
        <div
          v-if="house"
          class="house-detail"
          :data-house="house.key"
          :style="{ '--house-color': house.color }"
        >
          <div class="split-hero" :style="{ '--house-color': house.color }">
            <div>
              <span class="eyebrow">EQUIPOS HS · TU CASA EN EL CAMPUS</span>
              <h1>{{ house.name }}</h1>
              <h3>{{ house.tagline }}</h3>
              <p>{{ house.description }}</p>
              <RouterLink class="button yellow" to="/perfil">Elegir mi casa ↗</RouterLink>
              <p class="small-text">
                Tu elección se guarda desde tu perfil. Puedes explorar todas las casas libremente.
              </p>
            </div>
            <img :src="asset(house.image)" :alt="house.name" class="house-portrait" />
          </div>
          <div class="section-heading">
            <div>
              <span class="eyebrow">Encuentra a tu favorito</span>
              <h2>Los personajes de esta casa</h2>
            </div>
          </div>
          <div class="grid four">
            <article
              v-for="character in house.characters"
              :key="character.key"
              class="paper character-card"
            >
              <img :src="asset(character.image)" :alt="character.name" loading="lazy" />
              <h3>{{ character.name }}</h3>
              <span v-if="character.alias" class="card-kicker">{{ character.alias }}</span>
              <p>{{ character.description }}</p>
            </article>
          </div>
        </div>
        <div v-else class="paper empty">
          <h1>No encontramos esa casa</h1>
          <RouterLink class="button" to="/equipos">Explorar equipos</RouterLink>
        </div></template
      ><template v-else
        ><span class="eyebrow">Un lugar al que pertenecer</span>
        <h1>Encuentra<br /><em>tu casa.</em></h1>
        <p class="lead">No importa desde qué escenario cantes. Aquí hay un equipo para ti.</p>
        <div class="grid three">
          <RouterLink
            v-for="item in data"
            :key="item.key"
            :to="'/equipos/' + item.slug"
            class="paper house-card"
            :data-house="item.key"
            :style="{ '--house-color': item.color }"
            ><div class="house-art">
              <img :src="asset(item.image)" :alt="item.name" loading="lazy" /><span>✦</span>
            </div>
            <div class="house-card-body">
              <span class="card-kicker">{{ item.characters.length }} personajes</span>
              <h2>{{ item.name }}</h2>
              <p>{{ item.tagline }}</p>
              <span class="text-link">Conocer la casa ↗</span>
            </div></RouterLink
          >
        </div></template
      ></LoadState
    >
  </section>
</template>
