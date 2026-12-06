<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
defineProps<{ title: string }>()
defineEmits<{ requestClose: [] }>()
const dialog = ref<HTMLDialogElement>()
let previousOverflow = ''
onMounted(() => {
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  dialog.value?.showModal()
})
onBeforeUnmount(() => {
  document.body.style.overflow = previousOverflow
  dialog.value?.close()
})
</script>
<template>
  <dialog
    ref="dialog"
    class="app-dialog"
    aria-labelledby="dialog-title"
    @cancel.prevent="$emit('requestClose')"
  >
    <header>
      <div>
        <span class="eyebrow">FNAFHS · Comunidad</span>
        <h2 id="dialog-title">{{ title }}</h2>
      </div>
      <button
        type="button"
        class="icon-button"
        aria-label="Cerrar formulario"
        @click="$emit('requestClose')"
      >
        ×
      </button>
    </header>
    <div class="dialog-body"><slot /></div>
  </dialog>
</template>
