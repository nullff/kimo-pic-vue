<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { doPictureReview } from '@/api/pictureController'
import { PIC_REVIEW_STATUS_ENUM, PIC_REVIEW_STATUS_MAP } from '@/constants/picture'

const props = defineProps<{
  open: boolean
  pictureId?: string | number
  reviewStatus?: number
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  success: []
}>()

const submitting = ref(false)
const reviewMessage = ref('')

const isReject = computed(() => props.reviewStatus === PIC_REVIEW_STATUS_ENUM.REJECT)

watch(
  () => props.open,
  (open) => {
    if (open) {
      reviewMessage.value = isReject.value ? '管理员操作拒绝' : '管理员操作通过'
    }
  },
)

async function handleOk() {
  if (props.pictureId === undefined || props.reviewStatus === undefined) {
    return
  }
  submitting.value = true
  try {
    const res = await doPictureReview({
      id: props.pictureId as unknown as number,
      reviewStatus: props.reviewStatus,
      reviewMessage: reviewMessage.value,
    })
    if (res.data.code === 0) {
      message.success('审核操作成功')
      emit('update:open', false)
      emit('success')
    } else {
      message.error(`审核操作失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isReject ? '拒绝图片审核' : '通过图片审核'"
    :confirm-loading="submitting"
    :ok-text="isReject ? '确认拒绝' : '确认通过'"
    :ok-button-props="{ danger: isReject }"
    cancel-text="取消"
    destroy-on-close
    @ok="handleOk"
    @cancel="emit('update:open', false)"
  >
    <p class="review-tip">
      审核结果：
      <a-tag :color="isReject ? 'red' : 'green'">
        {{ PIC_REVIEW_STATUS_MAP[props.reviewStatus ?? -1] ?? '未知' }}
      </a-tag>
    </p>
    <a-textarea
      v-model:value="reviewMessage"
      :rows="3"
      placeholder="请输入审核意见（可选）"
      show-count
      :maxlength="200"
    />
  </a-modal>
</template>

<style scoped>
.review-tip {
  margin: 0 0 12px;
  color: #4d6480;
}
</style>
