<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  category?: string
  tags?: string[] | string
}>()

const containerRef = ref<HTMLElement | null>(null)
const isOverflow = ref(false)
let observer: ResizeObserver | null = null

const tagList = computed<string[]>(() => {
  const raw = props.tags
  if (Array.isArray(raw)) {
    return raw
  }
  if (!raw) {
    return []
  }
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})

const tooltipText = computed(() =>
  [props.category || '默认', ...tagList.value].join(' / '),
)

function checkOverflow() {
  const el = containerRef.value
  if (!el) {
    return
  }
  isOverflow.value = el.scrollWidth > el.clientWidth + 1
}

onMounted(() => {
  checkOverflow()
  observer = new ResizeObserver(checkOverflow)
  if (containerRef.value) {
    observer.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<template>
  <a-tooltip :title="tooltipText" placement="top">
    <div
      ref="containerRef"
      class="picture-tags"
      :class="{ 'is-overflow': isOverflow }"
    >
      <a-tag color="green">{{ category || '默认' }}</a-tag>
      <a-tag v-for="tag in tagList" :key="tag">{{ tag }}</a-tag>
    </div>
  </a-tooltip>
</template>

<style scoped>
.picture-tags {
  position: relative;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;
  height: 24px;
  overflow: hidden;
}

.picture-tags :deep(.ant-tag) {
  margin-inline-end: 0;
}

.picture-tags::after {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  padding-left: 14px;
  color: #4d6480;
  font-size: 14px;
  font-weight: 700;
  line-height: 24px;
  content: '';
  pointer-events: none;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, #fff 45%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.picture-tags.is-overflow::after {
  content: '…';
  opacity: 1;
}
</style>
