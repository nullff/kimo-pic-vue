<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    title?: string
    link?: string
  }>(),
  {
    title: '分享',
    link: '',
  },
)

const open = ref(false)

function openModal() {
  open.value = true
}

function closeModal() {
  open.value = false
}

defineExpose({ openModal })
</script>

<template>
  <a-modal v-model:open="open" :title="title" :footer="false" @cancel="closeModal">
    <div class="share-content">
      <h4 class="share-section-title">复制分享链接</h4>
      <a-typography-paragraph class="share-link" :copyable="{ text: link, tooltip: '点击复制' }">
        {{ link || '暂无分享链接' }}
      </a-typography-paragraph>

      <h4 class="share-section-title">手机扫码查看</h4>
      <div class="qrcode-wrap">
        <a-qrcode v-if="link" :value="link" :size="160" />
        <span v-else class="qrcode-empty">暂无分享链接</span>
      </div>
    </div>
  </a-modal>
</template>

<style scoped>
.share-content {
  padding: 8px 4px 4px;
}

.share-section-title {
  margin: 0 0 10px;
  color: #0e2a47;
  font-size: 14px;
  font-weight: 600;
}

.share-link {
  margin-bottom: 24px;
  padding: 10px 12px;
  word-break: break-all;
  background: #f7fbff;
  border-radius: 10px;
}

.qrcode-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
}

.qrcode-empty {
  color: #8aa3bf;
  font-size: 13px;
}
</style>
