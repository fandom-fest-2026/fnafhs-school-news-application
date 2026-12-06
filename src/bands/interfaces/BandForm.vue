<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { Band, BandDraft, MusicCatalog } from '../domain/models'
import { bandsApi } from '../infrastructure/bands-api'
import { errorMessage, safeLink } from '../../shared/infrastructure/http'
import AppDialog from '../../shared/interfaces/AppDialog.vue'
import RoleSelect from './RoleSelect.vue'
const props = defineProps<{ catalog: MusicCatalog; band?: Band }>()
const emit = defineEmits<{ close: []; saved: [band: Band] }>()
const original: BandDraft = props.band
  ? {
      name: props.band.name,
      description: props.band.description,
      genre: props.band.genre,
      socialUrl: props.band.socialUrl || '',
      avatarUrl: props.band.avatarUrl || '',
      maxMembers: props.band.maxMembers,
      isOpen: props.band.isOpen,
      seeking: [...props.band.seeking],
    }
  : {
      name: '',
      description: '',
      genre: '',
      socialUrl: '',
      avatarUrl: '',
      maxMembers: 8,
      isOpen: true,
      seeking: [],
    }
const form = reactive<BandDraft>({ ...original, seeking: [...original.seeking] }),
  role = ref(''),
  error = ref(''),
  busy = ref(false),
  clipboardMessage = ref('')
const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(original) || !!role.value)
function canClose() {
  return (
    !busy.value &&
    (!dirty.value ||
      window.confirm('Tienes una banda sin guardar. ¿Quieres descartar los cambios?'))
  )
}
function close() {
  if (canClose()) emit('close')
}
onBeforeRouteLeave(canClose)
async function paste() {
  try {
    const text = (await navigator.clipboard.readText()).trim()
    if (!safeLink(text)) throw new Error()
    form.socialUrl = text
    clipboardMessage.value = ''
  } catch {
    clipboardMessage.value =
      'No se pudo acceder al portapapeles. Pega el enlace con Ctrl+V o la opción Pegar de tu dispositivo.'
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(form.socialUrl || '')
    clipboardMessage.value = 'Enlace copiado.'
  } catch {
    clipboardMessage.value = 'Selecciona el enlace y usa Copiar en tu dispositivo.'
  }
}
async function submit() {
  busy.value = true
  error.value = ''
  try {
    const band = props.band
      ? await bandsApi.edit(props.band, form)
      : await bandsApi.create(form, role.value)
    emit('saved', band)
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <AppDialog :title="band ? 'Editar mi banda' : 'Crear mi banda'" @request-close="close"
    ><form class="form" autocomplete="off" @submit.prevent="submit">
      <p>Serás el líder. Puedes pertenecer a una banda a la vez.</p>
      <label
        >Nombre de la banda<input
          v-model="form.name"
          name="school-band-name"
          autocomplete="off"
          required
          minlength="3"
          maxlength="40"
          placeholder="Ej. Los Animatrónicos del Ritmo" /></label
      ><label
        >Género musical<select v-model="form.genre" required>
          <option value="">Elige un género</option>
          <option v-for="genre in catalog.genres" :key="genre">{{ genre }}</option>
        </select></label
      ><label
        >Descripción<textarea
          v-model="form.description"
          maxlength="600"
          rows="4"
          placeholder="¿Quiénes son? ¿Qué quieren compartir en el escenario?"
        /></label
      ><label
        >Enlace de tu foto o logo <small>(opcional)</small
        ><input
          v-model="form.avatarUrl"
          type="url"
          maxlength="1000"
          placeholder="https://…" /></label
      ><label
        >Red social o enlace de la banda
        <div class="input-action">
          <input
            v-model="form.socialUrl"
            type="url"
            name="school-band-social"
            autocomplete="off"
            maxlength="1000"
            placeholder="https://instagram.com/tubanda"
          /><button class="button small" type="button" @click="paste">Pegar</button
          ><button
            class="button outline small"
            type="button"
            :disabled="!form.socialUrl"
            @click="copy"
          >
            Copiar
          </button>
        </div></label
      >
      <p v-if="clipboardMessage" class="muted small-text" role="status">{{ clipboardMessage }}</p>
      <RoleSelect v-if="!band" v-model="role" :families="catalog.families" />
      <div class="form-row">
        <label
          >Máximo de integrantes<input
            v-model.number="form.maxMembers"
            type="number"
            min="2"
            max="12"
            required /></label
        ><label class="check-label"
          ><input v-model="form.isOpen" type="checkbox" />Reclutando integrantes</label
        >
      </div>
      <fieldset class="seeking-roles">
        <legend>Roles que buscas <small>(opcional)</small></legend>
        <details v-for="family in catalog.families" :key="family.key">
          <summary>{{ family.name }}</summary>
          <div class="chips">
            <label v-for="item in family.roles" :key="item.key" class="check-label"
              ><input v-model="form.seeking" type="checkbox" :value="item.key" />{{ item.icon }}
              {{ item.name }}</label
            >
          </div>
        </details>
      </fieldset>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <div class="form-actions">
        <button class="button" :disabled="busy">
          {{ busy ? 'Guardando…' : band ? 'Guardar cambios' : 'Crear banda ↗' }}</button><button
          class="button outline"
          type="button"
          :disabled="busy"
          @click="close"
        >
          Cancelar
        </button>
      </div>
    </form></AppDialog
  >
</template>
