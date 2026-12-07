<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { Profile, VersionedProfile } from '../domain/models'
import { communityApi } from '../infrastructure/community-api'
import { downloadCredential } from '../application/download-credential'
import { session } from '../../identity-and-access/application/session'
import { useRemote } from '../../shared/application/useRemote'
import { asset, errorMessage, safeLink } from '../../shared/infrastructure/http'
import LoadState from '../../shared/interfaces/LoadState.vue'
const houses = useRemote((signal) => communityApi.houses(signal), [])
const mine = useRemote<VersionedProfile | null>(
  (signal) => (session.actor ? communityApi.mine(signal) : Promise.resolve(null)),
  null,
  () => session.actor?.userId,
)
const form = reactive<Profile>({
    id: '',
    displayName: '',
    bio: '',
    houseKeys: [],
    favoriteCharacterKey: null,
  }),
  original = ref(''),
  version = ref(0)
const busy = ref(false),
  exporting = ref(false),
  message = ref(''),
  error = ref(''),
  reversed = ref(false),
  editing = ref(false)
watch(mine.data, (value) => {
  if (!value) return
  Object.assign(form, value.profile)
  version.value = value.version
  original.value = JSON.stringify(form)
})
const dirty = computed(() => !!original.value && JSON.stringify(form) !== original.value)
const primary = computed(() => houses.data.value.find((h) => h.key === form.houseKeys[0]))
const character = computed(() =>
  primary.value?.characters.find((c) => c.key === form.favoriteCharacterKey),
)
watch(
  () => form.houseKeys[0],
  () => {
    if (!primary.value?.characters.some((c) => c.key === form.favoriteCharacterKey))
      form.favoriteCharacterKey = null
  },
)
onBeforeRouteLeave(
  () =>
    !dirty.value ||
    window.confirm('Tienes cambios sin guardar en tu perfil. ¿Quieres descartarlos?'),
)
async function save() {
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    const saved = await communityApi.save(form, version.value)
    mine.data.value = saved
    message.value = 'Tu perfil y tus casas quedaron guardados.'
    editing.value = false
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
async function download() {
  exporting.value = true
  error.value = ''
  try {
    await downloadCredential(form, houses.data.value, reversed.value)
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    exporting.value = false
  }
}
function reloadProfile() {
  void mine.reload()
  void houses.reload()
}
</script>
<template>
  <section class="page">
    <div class="section-heading">
      <div>
        <span class="eyebrow">Tu identidad en el campus</span>
        <h1>Mi credencial</h1>
        <p>Tu voz, tu personaje y tu casa. Dale la vuelta para conocer el reverso.</p>
      </div>
      <div class="actions">
        <RouterLink class="button quiet" to="/mis-publicaciones">Mis publicaciones</RouterLink
        ><RouterLink v-if="session.actor?.canReview" class="button yellow" to="/revision"
          >Revisión editorial</RouterLink
        >
      </div>
    </div>
    <LoadState
      :loading="mine.loading.value || houses.loading.value"
      :error="mine.error.value || houses.error.value"
      @retry="reloadProfile"
      ><div v-if="mine.data.value" class="profile-layout" :class="{ 'editing-profile': editing }">
        <div class="credential-wrap">
          <button
            type="button"
            class="credential"
            :style="{
              '--team': primary?.color || '#7b2ff7',
              '--team2':
                houses.data.value.find((h) => h.key === form.houseKeys[1])?.color ||
                primary?.color ||
                '#d6249f',
            }"
            :class="{ reversed }"
            :aria-pressed="reversed"
            aria-label="Dar la vuelta a mi credencial"
            @click="reversed = !reversed"
          >
            <span class="credential-top">FNAFHS HIGH SCHOOL <span>✦</span></span
            ><template v-if="!reversed"
              ><span class="credential-band">CARNET DE LA COMUNIDAD ♫</span
              ><img
                v-if="safeLink(form.avatarUrl)"
                class="credential-avatar"
                :src="safeLink(form.avatarUrl)"
                alt=""
                referrerpolicy="no-referrer"
              /><span v-else class="credential-initial">{{
                form.displayName.slice(0, 1).toUpperCase() || '♫'
              }}</span
              ><span class="pill">MIEMBRO</span
              ><strong>{{ form.displayName || 'Estudiante' }}</strong
              ><span class="credential-bio">{{
                form.bio || 'Tu próxima historia empieza aquí.'
              }}</span
              ><span class="credential-house">{{
                primary?.name || 'Tu casa te espera'
              }}</span></template
            ><template v-else
              ><span class="credential-band">MI CASA EN EL CAMPUS</span
              ><img
                v-if="primary"
                class="credential-character"
                :src="asset(character?.image || primary.image)"
                alt=""
              /><span v-else class="credential-initial">✦</span
              ><strong>{{ primary?.name || 'Encuentra tu casa' }}</strong
              ><span class="credential-bio">{{
                character
                  ? 'Mi personaje favorito: ' + character.name
                  : 'Explora los Equipos HS y elige tu personaje favorito.'
              }}</span
              ><span v-if="form.houseKeys[1]" class="credential-house">{{
                houses.data.value.find((h) => h.key === form.houseKeys[1])?.name
              }}</span></template
            ><span class="credential-id"
              >ID · {{ form.id.slice(0, 8).toUpperCase()
              }}<small>Haz clic para girar ↻</small></span
            >
          </button>
          <div class="credential-actions">
            <button class="button yellow" :disabled="exporting || !form.id" @click="download">
              {{ exporting ? 'Generando…' : 'Guardar credencial PNG ↓' }}</button><button
              class="button quiet"
              @click="editing = !editing"
            >
              {{ editing ? 'Ver solo credencial' : 'Editar mi perfil' }}
            </button>
          </div>
          <p class="small-text">
            La imagen descarga el lado que estás viendo. El ID identifica tu perfil; no es una
            contraseña ni un código de acceso.
          </p>
        </div>
        <form class="paper form profile-form" @submit.prevent="save">
          <span class="card-kicker">Configuración personal</span>
          <h2>Así te conoce el campus</h2>
          <label
            >Nombre visible<input
              v-model="form.displayName"
              required
              minlength="2"
              maxlength="60"
              autocomplete="nickname" /></label
          ><label>Biografía<textarea v-model="form.bio" maxlength="500" rows="4" /></label
          ><label
            >Enlace de tu foto <small>(opcional)</small
            ><input
              v-model="form.avatarUrl"
              type="url"
              maxlength="1000"
              placeholder="https://…" /></label
          ><label
            >Red social <small>(opcional)</small
            ><input
              v-model="form.socialUrl"
              type="url"
              maxlength="1000"
              placeholder="https://…" /></label
          ><label
            >Tu página o proyecto <small>(opcional)</small
            ><input v-model="form.websiteUrl" type="url" maxlength="1000" placeholder="https://…"
          /></label>
          <fieldset>
            <legend>Tus casas <small>(hasta dos)</small></legend>
            <p class="muted small-text">
              La primera casa que elijas define tu personaje favorito. Para cambiar el orden,
              desmarca y vuelve a elegir.
            </p>
            <label v-for="house in houses.data.value" :key="house.key" class="check-label"
              ><input
                v-model="form.houseKeys"
                type="checkbox"
                :value="house.key"
                :disabled="form.houseKeys.length >= 2 && !form.houseKeys.includes(house.key)"
              />{{ house.name }}</label
            >
          </fieldset>
          <label
            >Personaje favorito<select v-model="form.favoriteCharacterKey" :disabled="!primary">
              <option :value="null">
                {{ primary ? 'Elige tu personaje' : 'Primero elige una casa' }}
              </option>
              <option v-for="item in primary?.characters || []" :key="item.key" :value="item.key">
                {{ item.name }}
              </option>
            </select></label
          ><button class="button" :disabled="busy || !dirty">
            {{ busy ? 'Guardando…' : 'Guardar perfil y casas' }}</button
          ><button class="button outline" type="button" @click="editing = false">
            Ver mi credencial
          </button>
        </form>
      </div>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <p v-if="message" class="notice success" role="status">{{ message }}</p></LoadState
    >
  </section>
</template>
