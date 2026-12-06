<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { RoleFamily } from '../domain/models'
const props = defineProps<{ families: RoleFamily[] }>()
const role = defineModel<string>({ required: true }),
  family = ref('')
const selected = computed(() => props.families.find((group) => group.key === family.value))
watch(
  () => [role.value, props.families] as const,
  () => {
    if (role.value)
      family.value =
        props.families.find((group) => group.roles.some((item) => item.key === role.value))?.key ||
        ''
  },
  { immediate: true },
)
function chooseFamily() {
  if (!selected.value?.roles.some((item) => item.key === role.value)) role.value = ''
}
</script>
<template>
  <div class="form-row role-selector">
    <label
      >Familia de tu rol<select v-model="family" required @change="chooseFamily">
        <option value="">Elige una familia</option>
        <option v-for="group in families" :key="group.key" :value="group.key">
          {{ group.name }}
        </option>
      </select></label
    ><label
      >Instrumento o especialidad<select v-model="role" :disabled="!selected" required>
        <option value="">
          {{ selected ? 'Elige tu especialidad' : 'Primero elige una familia' }}
        </option>
        <option v-for="item in selected?.roles || []" :key="item.key" :value="item.key">
          {{ item.icon }} {{ item.name }}
        </option>
      </select></label
    >
  </div>
</template>
