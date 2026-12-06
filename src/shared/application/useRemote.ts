import { onScopeDispose, ref, shallowRef, watch } from 'vue'
import { errorMessage } from '../infrastructure/http'

export function useRemote<T>(
  load: (signal: AbortSignal) => Promise<T>,
  initial: T,
  key: () => unknown = () => null,
) {
  const data = shallowRef<T>(initial),
    loading = ref(false),
    error = ref('')
  let controller: AbortController | null = null
  async function reload() {
    controller?.abort()
    const current = (controller = new AbortController())
    loading.value = true
    error.value = ''
    data.value = initial
    try {
      const result = await load(current.signal)
      if (!current.signal.aborted) data.value = result
    } catch (cause) {
      if (!current.signal.aborted) error.value = errorMessage(cause)
    } finally {
      if (!current.signal.aborted) loading.value = false
    }
  }
  watch(key, reload, { immediate: true })
  onScopeDispose(() => controller?.abort())
  return { data, loading, error, reload }
}
