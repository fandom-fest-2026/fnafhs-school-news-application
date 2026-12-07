<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { departmentsApi } from '../infrastructure/departments-api'
import { useRemote } from '../../shared/application/useRemote'
import { session } from '../../identity-and-access/application/session'
import { errorMessage, request } from '../../shared/infrastructure/http'
import type { Membership } from '../domain/models'
import LoadState from '../../shared/interfaces/LoadState.vue'
const route = useRoute(),
  busy = ref(false),
  message = ref(''),
  applications = ref<Membership[]>([]),
  applicationsOffset = ref(0),
  targetUser = ref('')
const departments = useRemote((signal) => departmentsApi.list(signal), [])
const department = computed(() => departments.data.value.find((d) => d.slug === route.params.slug))
const mine = useRemote<Membership | null>(
  (signal) =>
    session.actor && route.params.slug
      ? departmentsApi.mine(String(route.params.slug), signal)
      : Promise.resolve(null),
  null,
  () => [session.actor?.userId, route.params.slug],
)
async function loadApplications() {
  applications.value = []
  if (session.actor?.canManageCommunity && route.params.slug)
    applications.value = await departmentsApi.requests(
      String(route.params.slug),
      applicationsOffset.value,
    )
}
watch(
  () => [route.params.slug, session.actor?.userId, applicationsOffset.value],
  () => {
    message.value = ''
    void loadApplications().catch((cause) => {
      message.value = errorMessage(cause)
    })
  },
  { immediate: true },
)
async function act(run: () => Promise<unknown>) {
  busy.value = true
  message.value = ''
  try {
    await run()
    await mine.reload()
    await loadApplications()
  } catch (cause) {
    message.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}
function leave() {
  if (
    department.value &&
    mine.data.value &&
    window.confirm('¿Quieres salir de este departamento o cancelar tu solicitud?')
  )
    void act(() => departmentsApi.leave(department.value!.slug, mine.data.value!.version))
}
function assign() {
  if (!department.value) return
  void act(() =>
    request(
      `/departments/${department.value!.slug}/memberships/${encodeURIComponent(targetUser.value.trim())}/review`,
      {
        method: 'POST',
        body: {
          accept: true,
          version:
            applications.value.find((m) => m.membership.userId === targetUser.value.trim())
              ?.version || 0,
        },
      },
    ),
  )
}
</script>
<template>
  <section class="page departments-page" :data-department="department?.legacyView">
    <LoadState
      :loading="departments.loading.value"
      :error="departments.error.value"
      @retry="departments.reload"
      ><template v-if="route.params.slug && department"
        ><RouterLink class="text-link" to="/departamentos">← Todos los departamentos</RouterLink>
        <div class="split-hero">
          <div>
            <span class="eyebrow">VIDA ESCOLAR · DEPARTAMENTOS</span>
            <h1>{{ department.name }}</h1>
            <p class="lead">{{ department.description }}</p>
          </div>
          <span class="department-big-icon" aria-hidden="true">{{ department.icon }}</span>
        </div>
        <div class="grid two">
          <article class="paper prose">
            <span class="card-kicker">Aquí compartimos lo que nos gusta</span>
            <h2>Nuestro espacio</h2>
            <ul class="area-list">
              <li v-for="area in department.areas" :key="area">✦ {{ area }}</li>
            </ul>
            <p>
              {{
                department.joinMode === 'admin_only'
                  ? 'Este equipo está formado por integrantes designados por la administración.'
                  : 'Envía una solicitud para ser parte del club. La administración revisará tu ingreso.'
              }}
            </p>
          </article>
          <article class="paper prose">
            <h2>Tu lugar en el club</h2>
            <LoadState :loading="mine.loading.value" :error="mine.error.value" @retry="mine.reload"
              ><template v-if="!session.actor"
                ><p>Inicia sesión para consultar tu participación o enviar una solicitud.</p>
                <RouterLink
                  class="button"
                  :to="{ path: '/entrar', query: { next: route.fullPath } }"
                  >Entrar al colegio</RouterLink
                ></template
              ><template v-else-if="mine.data.value?.membership.status === 'active'"
                ><span class="pill">Ya eres integrante</span>
                <p>¡Bienvenido a {{ department.name }}!</p>
                <button class="button outline" :disabled="busy" @click="leave">
                  Salir del departamento
                </button></template
              ><template v-else-if="mine.data.value?.membership.status === 'pending'"
                ><span class="pill">Solicitud en revisión</span>
                <p>
                  Tu solicitud ya fue enviada. Recibirás el resultado al consultar esta sección.
                </p>
                <button class="button outline" :disabled="busy" @click="leave">
                  Cancelar solicitud
                </button></template
              ><template v-else-if="department.joinMode === 'request'"
                ><p>
                  {{
                    mine.data.value?.membership.status === 'rejected'
                      ? 'Tu solicitud anterior no fue aceptada. Puedes enviar una nueva.'
                      : '¿Te gustaría compartir tus ideas con este club?'
                  }}
                </p>
                <button
                  class="button"
                  :disabled="busy"
                  @click="
                    act(() => departmentsApi.join(department!.slug, mine.data.value?.version || 0))
                  "
                >
                  Solicitar ingreso ↗
                </button></template
              >
              <p v-else>
                El ingreso a este equipo se realiza por designación de la administración.
              </p></LoadState
            >
          </article>
        </div>
        <p v-if="message" class="notice error" role="alert">{{ message }}</p>
        <article v-if="session.actor?.canManageCommunity" class="paper prose management-panel">
          <h2>Gestión del departamento</h2>
          <div v-for="item in applications" :key="item.membership.userId" class="request-row">
            <p>
              Estudiante {{ item.membership.userId.slice(0, 8)
              }}<small>{{ item.membership.status }}</small>
            </p>
            <template v-if="item.membership.status === 'pending'"
              ><button
                class="button small"
                :disabled="busy"
                @click="act(() => departmentsApi.review(department!.slug, item, true))"
              >
                Aceptar</button
              ><button
                class="button outline small"
                :disabled="busy"
                @click="act(() => departmentsApi.review(department!.slug, item, false))"
              >
                Rechazar
              </button></template
            >
          </div>
          <p v-if="!applications.length" class="muted">
            No hay solicitudes ni integrantes en esta página.
          </p>
          <div class="actions">
            <button
              class="button outline small"
              :disabled="applicationsOffset === 0"
              @click="applicationsOffset = Math.max(0, applicationsOffset - 100)"
            >
              Anterior</button
            ><button
              class="button outline small"
              :disabled="applications.length < 100"
              @click="applicationsOffset += 100"
            >
              Siguiente
            </button>
          </div>
          <form
            v-if="department.joinMode === 'admin_only'"
            class="form assignment-form"
            @submit.prevent="assign"
          >
            <label
              >ID del estudiante<input
                v-model="targetUser"
                required
                pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
                placeholder="ID completo de su perfil" /></label
            ><button class="button" :disabled="busy">Designar integrante</button>
          </form>
        </article></template
      >
      <div v-else-if="route.params.slug" class="paper empty">
        <h1>No encontramos ese departamento</h1>
        <RouterLink class="button" to="/departamentos">Ver los clubes</RouterLink>
      </div>
      <template v-else
        ><span class="eyebrow">Crea, aprende y comparte</span>
        <h1>Encuentra<br /><em>tu talento.</em></h1>
        <p class="lead">Un club para tus ideas. Un equipo para ponerlas en movimiento.</p>
        <div class="grid three">
          <RouterLink
            v-for="item in departments.data.value"
            :key="item.slug"
            :to="'/departamentos/' + item.slug"
            class="paper department-card"
            :data-department="item.legacyView"
            ><span class="space-icon">{{ item.icon }}</span
            ><span class="card-kicker">{{
              item.joinMode === 'request' ? 'Club escolar' : 'Equipo del colegio'
            }}</span>
            <h2>{{ item.name }}</h2>
            <p>{{ item.description }}</p>
            <span class="text-link">Explorar departamento ↗</span></RouterLink
          >
        </div>
        <RouterLink class="paper band-invitation" to="/bandas"
          ><span>♫</span>
          <div>
            <span class="card-kicker">¿Tu talento es la música?</span>
            <h2>Las bandas tienen su propio escenario.</h2>
            <p>Elige tu instrumento, encuentra tu grupo y comparte tu sonido.</p>
          </div>
          <b class="text-link">Explorar bandas ↗</b></RouterLink
        ></template
      ></LoadState
    >
  </section>
</template>
