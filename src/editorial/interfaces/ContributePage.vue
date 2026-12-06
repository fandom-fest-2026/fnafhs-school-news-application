<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { categories, days } from '../domain/models'
import { editorialApi } from '../infrastructure/editorial-api'
import { errorMessage } from '../../shared/infrastructure/http'
const today = new Date()
today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
const initial = {
  title: '',
  subtitle: '',
  content: '',
  category: 'noticia',
  dayOfWeek: 'lunes',
  editionDate: today.toISOString().slice(0, 10),
}
const form = reactive({ ...initial }),
  busy = ref(false),
  error = ref(''),
  submitted = ref(false)
const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(initial))
onBeforeRouteLeave(
  () =>
    !dirty.value ||
    submitted.value ||
    window.confirm('Tienes una publicación sin enviar. ¿Quieres salir y descartar los cambios?'),
)
async function submit() {
  busy.value = true
  error.value = ''
  try {
    await editorialApi.submit(form)
    submitted.value = true
    Object.assign(form, initial)
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <section class="page narrow">
    <span class="eyebrow">Tu voz importa</span>
    <h1>Cuéntanos<br /><em>tu historia.</em></h1>
    <p>
      Envía tu publicación al periódico escolar. El equipo editorial la revisará antes de
      publicarla.
    </p>
    <div v-if="submitted" class="paper empty" role="status">
      <span class="empty-icon">✓</span>
      <h2>Tu historia ya está en revisión</h2>
      <p>Podrás consultar su estado en tus publicaciones.</p>
      <RouterLink class="button" to="/mis-publicaciones">Ver mis publicaciones</RouterLink
      ><button class="text-button" @click="submitted = false">Escribir otra historia</button>
    </div>
    <form v-else class="paper form" @submit.prevent="submit">
      <label
        >Titular<input
          v-model="form.title"
          required
          minlength="3"
          maxlength="160"
          placeholder="¿Qué está pasando en el campus?" /></label
      ><label
        >Subtítulo <small>(opcional)</small><input v-model="form.subtitle" maxlength="300"
      /></label>
      <div class="form-row">
        <label
          >Sección<select v-model="form.category">
            <option v-for="(label, key) in categories" :key="key" :value="key">{{ label }}</option>
          </select></label
        ><label
          >Día de edición<select v-model="form.dayOfWeek">
            <option v-for="(label, key) in days" :key="key" :value="key">{{ label }}</option>
          </select></label
        >
      </div>
      <label>Fecha de edición<input v-model="form.editionDate" type="date" required /></label
      ><label
        >Tu historia<textarea
          v-model="form.content"
          rows="10"
          required
          minlength="10"
          maxlength="20000"
          placeholder="Comparte los detalles. Si usas información de otra fuente, menciona su autoría."
        /><small>{{ form.content.length }} / 20 000 caracteres</small></label
      >
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <button class="button" :disabled="busy">
        {{ busy ? 'Enviando…' : 'Enviar a revisión ↗' }}
      </button>
    </form>
  </section>
</template>
