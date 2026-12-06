<script setup lang="ts">
defineProps<{ loading?: boolean; error?: string }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <p v-if="loading" class="state" role="status">Afinando el escenario…</p>
  <div v-else-if="error" class="notice error" role="alert">
    <p>{{ error }}</p>
    <button class="button small" @click="$emit('retry')">Volver a intentar</button>
  </div>
  <slot v-else />
</template>
