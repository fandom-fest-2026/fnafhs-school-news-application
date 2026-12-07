<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { categories } from '../domain/models'

const props = defineProps<{ navigationOpen: boolean }>()
const route = useRoute(),
  root = ref<HTMLElement>(),
  trigger = ref<HTMLButtonElement>(),
  open = ref(false)
let interaction: 'pointer' | 'keyboard' = 'pointer'
function desktopHover() {
  return window.matchMedia('(min-width: 1051px) and (hover: hover) and (pointer: fine)').matches
}
function close() {
  open.value = false
}
function enter(event: PointerEvent) {
  if (event.pointerType !== 'touch' && desktopHover()) {
    interaction = 'pointer'
    open.value = true
  }
}
function leave() {
  if (interaction === 'pointer' && desktopHover()) close()
}
function toggle(event: MouseEvent) {
  interaction = event.detail === 0 ? 'keyboard' : 'pointer'
  open.value = event.detail > 0 && desktopHover() ? true : !open.value
}
async function focusFirst() {
  interaction = 'keyboard'
  open.value = true
  await nextTick()
  root.value?.querySelector<HTMLAnchorElement>('.nav-dropdown a')?.focus()
}
function escape() {
  close()
  trigger.value?.focus()
}
function focusOut(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) close()
}
function outside(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) close()
}
watch(() => route.fullPath, close)
watch(
  () => props.navigationOpen,
  (value) => {
    if (!value) close()
  },
)
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>
<template>
  <div
    ref="root"
    class="sections-menu"
    @pointerenter="enter"
    @pointerleave="leave"
    @focusout="focusOut"
    @keydown.esc.stop.prevent="escape"
  >
    <button
      ref="trigger"
      class="sections-trigger"
      type="button"
      :aria-expanded="open"
      aria-controls="sections-links"
      @click="toggle"
      @keydown.down.prevent="focusFirst"
    >
      Secciones <span aria-hidden="true">▾</span>
    </button>
    <div v-if="open" id="sections-links" class="nav-dropdown">
      <RouterLink to="/periodico">Periódico escolar</RouterLink>
      <RouterLink
        v-for="(label, key) in categories"
        :key="key"
        :to="{ path: '/periodico', query: { categoria: key } }"
        >{{ label }}</RouterLink
      >
    </div>
  </div>
</template>
<style scoped>
.sections-menu {
  position: relative;
}
.sections-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.sections-trigger:hover,
.sections-trigger[aria-expanded='true'] {
  color: var(--yellow);
}
.sections-trigger span {
  transition: transform 0.15s;
}
.sections-trigger[aria-expanded='true'] span {
  transform: rotate(180deg);
}
@media (max-width: 1050px) {
  .sections-menu {
    padding: 0 15px;
  }
  .sections-trigger {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
