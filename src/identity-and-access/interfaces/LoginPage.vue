<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session, signIn } from '../application/session'
import { errorMessage } from '../../shared/infrastructure/http'
const route = useRoute(),
  router = useRouter(),
  email = ref(''),
  password = ref(''),
  error = ref('')
async function submit() {
  error.value = ''
  try {
    await signIn(email.value, password.value)
    password.value = ''
    const next = String(route.query.next || '/perfil')
    await router.replace(next.startsWith('/') && !next.startsWith('//') ? next : '/perfil')
  } catch (cause) {
    password.value = ''
    error.value = errorMessage(cause)
  }
}
</script>
<template>
  <section class="page narrow">
    <span class="eyebrow">Tu lugar en el campus</span>
    <h1>¡Qué bueno verte!</h1>
    <p>Inicia sesión con tu cuenta de la comunidad.</p>
    <form class="paper form" @submit.prevent="submit">
      <label
        >Correo electrónico<input
          v-model="email"
          type="email"
          autocomplete="username"
          required
          maxlength="254" /></label
      ><label
        >Contraseña<input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          maxlength="1024"
      /></label>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <button class="button" :disabled="session.busy">
        {{ session.busy ? 'Entrando…' : 'Entrar al colegio ↗' }}
      </button>
      <p class="muted small-text">
        Tu sesión se mantiene en esta pestaña. Al recargar, vuelve a iniciar sesión.
      </p>
    </form>
  </section>
</template>
