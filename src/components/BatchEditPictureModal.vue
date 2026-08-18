<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { editPictureByBatch, listPictureTagCategory } from '@/api/pictureController'

const props = defineProps<{
  pictureList?: API.PictureVO[]
  spaceId?: string | number
}>()

const emit = defineEmits<{ success: [] }>()

const open = ref(false)
const submitting = ref(false)
const categoryOptions = ref<{ value: string; label: string }[]>([])
const tagOptions = ref<{ value: string; label: string }[]>([])

const formData = reactive<{
  category?: string
  tags?: string[]
  nameRule?: string
}>({})

function openModal() {
  formData.category = undefined
  formData.tags = undefined
  formData.nameRule = undefined
  open.value = true
}

function closeModal() {
  open.value = false
}

async function getTagCategoryOptions() {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    tagOptions.value = (res.data.data.tagList ?? []).map((data) => ({
      value: data,
      label: data,
    }))
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data) => ({
      value: data,
      label: data,
    }))
  } else {
    message.error(`加载选项失败，${res.data.message ?? '未知错误'}`)
  }
}

async function handleSubmit() {
  const pictureList = props.pictureList
  const pictureIdList = (pictureList ?? [])
    .map((picture) => picture.id)
    .filter((id): id is number => id !== undefined && id !== null)
  if (!pictureIdList.length) {
    message.warning('当前页面没有可编辑的图片')
    return
  }
  submitting.value = true
  try {
    const res = await editPictureByBatch({
      pictureIdList,
      spaceId: props.spaceId as unknown as number,
      category: formData.category,
      tags: formData.tags,
      nameRule: formData.nameRule,
    })
    if (res.data.code === 0 && res.data.data) {
      message.success('操作成功')
      closeModal()
      emit('success')
    } else {
      message.error(`操作失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    submitting.value = false
  }
}

defineExpose({ openModal })

onMounted(getTagCategoryOptions)
</script>

<template>
  <a-modal v-model:open="open" title="批量编辑图片" :footer="false" @cancel="closeModal">
    <a-typography-paragraph type="secondary" class="batch-tip">
      * 只对当前页面的图片生效
    </a-typography-paragraph>

    <a-form layout="vertical" :model="formData" @finish="handleSubmit">
      <a-form-item label="分类" name="category">
        <a-auto-complete
          v-model:value="formData.category"
          :options="categoryOptions"
          placeholder="请输入分类"
          allow-clear
        />
      </a-form-item>

      <a-form-item label="标签" name="tags">
        <a-select
          v-model:value="formData.tags"
          :options="tagOptions"
          mode="tags"
          placeholder="请输入标签"
          allow-clear
        />
      </a-form-item>

      <a-form-item label="命名规则" name="nameRule">
        <a-input
          v-model:value="formData.nameRule"
          placeholder="输入 {序号} 可动态生成"
          allow-clear
        />
      </a-form-item>

      <a-form-item>
        <a-button type="primary" html-type="submit" block :loading="submitting">提交</a-button>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<style scoped>
.batch-tip {
  margin-bottom: 16px;
}
</style>
