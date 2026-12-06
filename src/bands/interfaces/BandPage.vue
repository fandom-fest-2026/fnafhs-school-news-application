<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bandsApi } from '../infrastructure/bands-api'
import type { Band } from '../domain/models'
import { session } from '../../identity-and-access/application/session'
import { useRemote } from '../../shared/application/useRemote'
import { errorMessage, safeLink } from '../../shared/infrastructure/http'
import LoadState from '../../shared/interfaces/LoadState.vue'
import BandForm from './BandForm.vue'
import RoleSelect from './RoleSelect.vue'
const route = useRoute(),
  router = useRouter(),
  role = ref(''),
  editing = ref(false),
  busy = ref(false),
  message = ref('')
const catalog = useRemote((signal) => bandsApi.catalog(signal), { families: [], genres: [] })
const band = useRemote<Band | null>(
  (signal) => bandsApi.find(String(route.params.id), signal),
  null,
  () => [route.params.id, session.actor?.userId],
)
const leader = computed(
  () => !!band.data.value && session.actor?.userId === band.data.value.leaderId,
)
const member = computed(() =>
  band.data.value?.members.some((m) => m.userId === session.actor?.userId),
)
const pending = computed(() =>
  band.data.value?.requests.find(
    (r) => r.userId === session.actor?.userId && r.status === 'pending',
  ),
)
function roleName(key: string) {
  return catalog.data.value.families.flatMap((f) => f.roles).find((r) => r.key === key)?.name || key
}
async function action(run: () => Promise<unknown>) {
  busy.value = true
  message.value = ''
  try {
    await run()
    await band.reload()
  } catch (cause) {
    message.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
function leave() {
  if (band.data.value && window.confirm('¿Quieres salir de esta banda?'))
    void action(() => bandsApi.leave(band.data.value!))
}
async function remove() {
  if (
    !band.data.value ||
    !window.confirm('¿Disolver esta banda? Se eliminarán sus integrantes y solicitudes.')
  )
    return
  busy.value = true
  try {
    await bandsApi.remove(band.data.value)
    await router.push('/bandas')
  } catch (cause) {
    message.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
function reloadBand() {
  void band.reload()
  void catalog.reload()
}
function bandSaved() {
  editing.value = false
  void band.reload()
}
</script>
<template>
  <section class="page">
    <RouterLink class="text-link" to="/bandas">← Todas las bandas</RouterLink
    ><LoadState
      :loading="band.loading.value || catalog.loading.value"
      :error="band.error.value || catalog.error.value"
      @retry="reloadBand"
      ><template v-if="band.data.value"
        ><div class="split-hero">
          <div>
            <span class="eyebrow">{{ band.data.value.genre }} · BANDA ESCOLAR</span>
            <h1>{{ band.data.value.name }}</h1>
            <p class="lead">{{ band.data.value.description }}</p>
            <div class="chips">
              <span class="pill"
                >{{ band.data.value.members.length }} /
                {{ band.data.value.maxMembers }} integrantes</span
              ><span class="pill">{{
                band.data.value.isOpen ? 'Abierta a solicitudes' : 'Reclutamiento cerrado'
              }}</span>
            </div>
            <a
              v-if="safeLink(band.data.value.socialUrl)"
              class="text-link"
              :href="safeLink(band.data.value.socialUrl)"
              target="_blank"
              rel="noopener noreferrer"
              >Red social de la banda ↗</a
            >
          </div>
          <img
            v-if="safeLink(band.data.value.avatarUrl)"
            class="band-logo"
            :src="safeLink(band.data.value.avatarUrl)"
            :alt="band.data.value.name"
            referrerpolicy="no-referrer"
          />
          <div v-else class="band-logo-placeholder" aria-hidden="true">♫</div>
        </div>
        <p v-if="message" class="notice error" role="alert">{{ message }}</p>
        <div class="grid two">
          <article class="paper prose">
            <h2>En el escenario</h2>
            <ul class="member-list">
              <li v-for="(item, index) in band.data.value.members" :key="item.userId">
                <span class="member-initial">{{ index + 1 }}</span>
                <div>
                  <strong>{{
                    item.userId === session.actor?.userId
                      ? 'Tú'
                      : item.userId === band.data.value.leaderId
                        ? 'Líder de la banda'
                        : 'Integrante ' + (index + 1)
                  }}</strong>
                  <p>{{ roleName(item.role) }}</p>
                </div>
                <span v-if="item.userId === band.data.value.leaderId" class="pill">Líder</span>
              </li>
            </ul>
            <h3 v-if="band.data.value.seeking.length">Buscamos estas voces</h3>
            <div class="chips">
              <span v-for="key in band.data.value.seeking" :key="key" class="pill">{{
                roleName(key)
              }}</span>
            </div>
          </article>
          <article class="paper prose">
            <template v-if="leader"
              ><h2>Tu banda, tu escenario</h2>
              <p>Revisa las solicitudes y mantén los datos de tu banda al día.</p>
              <div class="actions">
                <button class="button" @click="editing = true">Editar banda</button
                ><button class="button outline" :disabled="busy" @click="remove">
                  Disolver banda
                </button>
              </div>
              <div
                v-for="item in band.data.value.requests.filter((r) => r.status === 'pending')"
                :key="item.id"
                class="request-row"
              >
                <p>
                  Solicitud · {{ roleName(item.role)
                  }}<small>ID {{ item.userId.slice(0, 8) }}</small>
                </p>
                <button
                  class="button small"
                  :disabled="busy"
                  @click="action(() => bandsApi.review(band.data.value!, item.id, true))"
                >
                  Aceptar</button
                ><button
                  class="button outline small"
                  :disabled="busy"
                  @click="action(() => bandsApi.review(band.data.value!, item.id, false))"
                >
                  Rechazar
                </button>
              </div>
              <p v-if="!band.data.value.requests.some((r) => r.status === 'pending')" class="muted">
                No hay solicitudes pendientes.
              </p></template
            ><template v-else-if="member"
              ><h2>Ya eres parte de esta banda</h2>
              <p>¡A compartir tu música con el campus!</p>
              <button class="button outline" :disabled="busy" @click="leave">
                Salir de la banda
              </button></template
            ><template v-else-if="pending"
              ><h2>Tu solicitud está en revisión</h2>
              <p>El líder de la banda revisará tu especialidad.</p></template
            ><template v-else-if="!session.actor"
              ><h2>Encuentra tu lugar</h2>
              <p>Inicia sesión para solicitar unirte a la banda.</p>
              <RouterLink class="button" :to="{ path: '/entrar', query: { next: route.fullPath } }"
                >Entrar al colegio</RouterLink
              ></template
            >
            <form
              v-else-if="
                band.data.value.isOpen &&
                band.data.value.members.length < band.data.value.maxMembers
              "
              class="form"
              @submit.prevent="action(() => bandsApi.join(band.data.value!, role))"
            >
              <h2>Tu sonido nos falta</h2>
              <p>Elige tu rol y envía una solicitud al líder.</p>
              <RoleSelect v-model="role" :families="catalog.data.value.families" /><button
                class="button"
                :disabled="busy || !role"
              >
                Enviar solicitud ↗
              </button>
            </form>
            <template v-else
              ><h2>Escenario completo</h2>
              <p>Esta banda no está recibiendo solicitudes en este momento.</p></template
            >
          </article>
        </div>
        <BandForm
          v-if="editing"
          :band="band.data.value"
          :catalog="catalog.data.value"
          @close="editing = false"
          @saved="bandSaved" /></template
    ></LoadState>
  </section>
</template>
