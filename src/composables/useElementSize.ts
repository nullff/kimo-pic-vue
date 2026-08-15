import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Ref } from 'vue'

export function useElementSize(target: Ref<HTMLElement | null>) {
  const width = ref(0)
  const height = ref(0)
  let observer: ResizeObserver | undefined

  onMounted(() => {
    const el = target.value
    if (!el) {
      return
    }
    const update = () => {
      width.value = el.clientWidth
      height.value = el.clientHeight
    }
    update()
    observer = new ResizeObserver(update)
    observer.observe(el)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })

  return { width, height }
}
