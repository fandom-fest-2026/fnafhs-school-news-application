<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session, signOut } from '../identity-and-access/application/session'
import { categories } from '../editorial/domain/models'
import { errorMessage } from '../shared/infrastructure/http'
const route = useRoute(),
  router = useRouter(),
  menu = ref(false),
  error = ref('')
watch(
  () => route.fullPath,
  () => {
    menu.value = false
    error.value = ''
  },
)
watch(
  () => session.actor,
  (actor) => {
    if (!actor && route.meta.auth) void router.replace('/entrar')
  },
)
async function logout() {
  try {
    await signOut()
  } catch (cause) {
    error.value = errorMessage(cause) + ' La sesión local se cerró.'
  }
}
function focusMain() {
  const main = document.getElementById('main')
  main?.focus()
  main?.scrollIntoView()
}
</script>
<template>
  <a class="skip-link" href="#main" @click.prevent="focusMain">Saltar al contenido</a>
  <div class="topline">
    <span>♫ FNAFHS HIGH SCHOOL · VIDA ESTUDIANTIL</span><span>UN COLEGIO, MUCHAS VOCES ✦</span>
  </div>
  <header class="site-header">
    <div class="header-inner">
      <RouterLink class="brand" to="/colegio" aria-label="FNAFHS School News, colegio"
        ><span class="brand-mark">♫</span
        ><span><strong>FNAFHS</strong><small>SCHOOL NEWS</small></span></RouterLink
      >
      <button
        class="menu-toggle"
        :aria-expanded="menu"
        aria-controls="main-nav"
        :aria-label="menu ? 'Cerrar menú' : 'Abrir menú'"
        @click="menu = !menu"
      >
        {{ menu ? '×' : '☰' }}
      </button>
      <nav
        id="main-nav"
        :class="{ open: menu }"
        aria-label="Navegación principal"
        @keydown.esc="menu = false"
      >
        <RouterLink to="/colegio">Colegio</RouterLink>
        <details>
          <summary>Secciones</summary>
          <div class="nav-dropdown">
            <RouterLink to="/periodico">Periódico escolar</RouterLink
            ><RouterLink
              v-for="(label, key) in categories"
              :key="key"
              :to="{ path: '/periodico', query: { categoria: key } }"
              >{{ label }}</RouterLink
            >
          </div>
        </details>
        <RouterLink to="/equipos">Equipos HS</RouterLink
        ><RouterLink to="/departamentos">Departamentos</RouterLink
        ><RouterLink to="/bandas">Bandas</RouterLink
        ><RouterLink to="/navidad" class="christmas-link">Navidad ✦</RouterLink>
      </nav>
      <div class="account-actions">
        <RouterLink v-if="!session.actor" class="button quiet small" to="/entrar"
          >Entrar ↗</RouterLink
        ><template v-else
          ><RouterLink class="button quiet small" to="/perfil">Mi perfil</RouterLink
          ><button class="text-button" @click="logout">Salir</button></template
        >
      </div>
    </div>
  </header>
  <p v-if="error" class="notice error" role="alert">{{ error }}</p>
  <main id="main" tabindex="-1"><RouterView /></main>
  <section class="feedback-banner">
    <div>
      <span class="eyebrow">Este colegio lo construimos juntos</span>
      <h2>Déjanos tus comentarios y mejoras</h2>
      <p>
        Cuéntanos qué ocurrió, en qué sección y cómo te gustaría mejorarlo. ¡Sé detallista, por
        favor!
      </p>
    </div>
    <a
      class="button yellow"
      href="https://github.com/fandom-fest-2026/fnafhs-school-news-application/issues/new"
      target="_blank"
      rel="noopener noreferrer"
      >Compartir una idea ↗</a
    >
  </section>
  <footer class="site-footer">
    <RouterLink class="brand" to="/colegio"
      ><span class="brand-mark">♫</span><strong>FNAFHS</strong></RouterLink
    >
    <p>Un colegio. Muchas voces. Tu comunidad.</p>
    <div>
      <RouterLink to="/colabora">Colabora</RouterLink><RouterLink to="/acerca">Acerca</RouterLink
      ><a href="https://github.com/fandom-fest-2026" target="_blank" rel="noopener noreferrer"
        >Fandom Fest ↗</a
      >
    </div>
    <small
      >Proyecto de fans. Personajes e ilustraciones pertenecen a sus respectivos autores.</small
    >
  </footer>
</template>
