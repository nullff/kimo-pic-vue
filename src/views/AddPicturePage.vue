<script setup lang="ts">
import { computed, onMounted, reactive, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { EditOutlined, FullscreenOutlined } from '@ant-design/icons-vue'
import PictureUpload from '@/components/PictureUpload.vue'
import UrlPictureUpload from '@/components/UrlPictureUpload.vue'
import ImageCropperModal from '@/components/ImageCropperModal.vue'
import ImageOutPaintingModal from '@/components/ImageOutPaintingModal.vue'
import { editPicture, getPictureVoById, listPictureTagCategory } from '@/api/pictureController'
import { getSpaceVoById } from '@/api/spaceController'
import { SPACE_PERMISSION_ENUM, SPACE_TYPE_ENUM } from '@/constants/space'

const route = useRoute()
const router = useRouter()
const submitting = ref(false)
const urlQuery = typeof route.query.url === 'string' ? route.query.url : undefined
const uploadType = ref<'file' | 'url'>(urlQuery ? 'url' : 'file')
const picture = ref<API.PictureVO>()
const space = ref<API.SpaceVO>()
const pictureForm = reactive<Partial<API.PictureEditRequest>>({})
const categoryOptions = ref<{ value: string; label: string }[]>([])
const tagOptions = ref<{ value: string; label: string }[]>([])
const imageCropperRef = ref<InstanceType<typeof ImageCropperModal>>()
const imageOutPaintingRef = ref<InstanceType<typeof ImageOutPaintingModal>>()

const isEdit = computed(() => Boolean(route.query.id))
const pageTitle = computed(() => (isEdit.value ? '修改图片' : '创建图片'))
const spaceId = computed<string | undefined>(() => {
  const querySpaceId = route.query.spaceId
  if (typeof querySpaceId === 'string' && querySpaceId) {
    return querySpaceId
  }
  return picture.value?.spaceId ? String(picture.value.spaceId) : undefined
})

let spaceFetchSeq = 0
watchEffect(async () => {
  const id = spaceId.value
  const seq = ++spaceFetchSeq
  space.value = undefined
  if (!id) {
    return
  }
  const res = await getSpaceVoById({ id: id as unknown as number })
  if (seq !== spaceFetchSeq) {
    return
  }
  if (res.data.code === 0 && res.data.data) {
    space.value = res.data.data
  }
})

const canEditPicture = computed(() => {
  const currentSpace = space.value
  if (!currentSpace || currentSpace.spaceType !== SPACE_TYPE_ENUM.TEAM) {
    return true
  }
  const permissionList = currentSpace.permissionList ?? []
  return permissionList.length === 0 || permissionList.includes(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
})

function onSuccess(newPicture: API.PictureVO) {
  picture.value = newPicture
  pictureForm.name = newPicture.name
}

function onCropSuccess(newPicture: API.PictureVO) {
  picture.value = newPicture
  pictureForm.name = newPicture.name
}

function doEditPicture() {
  imageCropperRef.value?.openModal()
}

function doImagePainting() {
  imageOutPaintingRef.value?.openModal()
}

function onImageOutPaintingSuccess(newPicture: API.PictureVO) {
  picture.value = newPicture
  pictureForm.name = newPicture.name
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

async function getOldPicture() {
  const id = route.query.id
  if (!id) {
    return
  }
  // 后端 Long 类型 id 以字符串返回，不能转 Number，否则会丢失精度
  const res = await getPictureVoById({ id: id as unknown as number })
  if (res.data.code === 0 && res.data.data) {
    const data = res.data.data
    picture.value = data
    pictureForm.id = data.id
    pictureForm.name = data.name
    pictureForm.introduction = data.introduction
    pictureForm.category = data.category
    pictureForm.tags = data.tags ?? []
  } else {
    message.error(`获取图片信息失败，${res.data.message ?? '未知错误'}`)
  }
}

async function handleSubmit(values: Partial<API.PictureEditRequest>) {
  const pictureId = picture.value?.id
  if (!pictureId) {
    return
  }
  submitting.value = true
  try {
    const res = await editPicture({ id: pictureId, ...values })
    if (res.data.code === 0 && res.data.data) {
      message.success(isEdit.value ? '修改成功' : '创建成功')
      router.push({ path: `/picture/${pictureId}` })
    } else {
      message.error(`${isEdit.value ? '修改' : '创建'}失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  getTagCategoryOptions()
  getOldPicture()
})
</script>

<template>
  <section id="addPicturePage" class="add-page">
    <h2 class="page-title">{{ pageTitle }}</h2>

    <div class="page-card">
      <a-typography-paragraph v-if="spaceId" type="secondary" class="space-tip">
        保存至空间：
        <a :href="`/space/${spaceId}`" target="_blank" rel="noopener noreferrer">
          空间 {{ spaceId }}
        </a>
      </a-typography-paragraph>

      <a-tabs v-model:activeKey="uploadType" class="upload-tabs">
        <a-tab-pane key="file" tab="文件上传">
          <PictureUpload :picture="picture" :space-id="spaceId" :on-success="onSuccess" />
        </a-tab-pane>
        <a-tab-pane key="url" tab="URL 上传" force-render>
          <UrlPictureUpload
            :picture="picture"
            :space-id="spaceId"
            :initial-url="urlQuery"
            :on-success="onSuccess"
          />
        </a-tab-pane>
      </a-tabs>

      <div v-if="picture" class="edit-bar">
        <a-space size="middle">
          <a-tooltip :title="canEditPicture ? '' : '当前账号没有编辑权限'">
            <a-button type="primary" ghost :disabled="!canEditPicture" @click="doEditPicture">
              <template #icon><EditOutlined /></template>
              编辑图片
            </a-button>
          </a-tooltip>
          <a-button type="primary" ghost @click="doImagePainting">
            <template #icon><FullscreenOutlined /></template>
            AI 扩图
          </a-button>
        </a-space>
        <ImageCropperModal
          ref="imageCropperRef"
          :image-url="picture.url"
          :picture="picture"
          :space-id="spaceId"
          :space="space"
          @success="onCropSuccess"
        />
        <ImageOutPaintingModal
          ref="imageOutPaintingRef"
          :picture="picture"
          @success="onImageOutPaintingSuccess"
        />
      </div>

      <a-form
        v-if="picture"
        layout="vertical"
        :model="pictureForm"
        class="picture-form"
        @finish="handleSubmit"
      >
        <a-form-item label="名称" name="name" :rules="[{ required: true, message: '请输入名称' }]">
          <a-input v-model:value="pictureForm.name" placeholder="请输入名称" allow-clear />
        </a-form-item>

        <a-form-item label="简介" name="introduction">
          <a-textarea
            v-model:value="pictureForm.introduction"
            placeholder="请输入简介"
            :rows="2"
            allow-clear
          />
        </a-form-item>

        <a-form-item label="分类" name="category">
          <a-auto-complete
            v-model:value="pictureForm.category"
            :options="categoryOptions"
            placeholder="请输入分类"
            allow-clear
          />
        </a-form-item>

        <a-form-item label="标签" name="tags">
          <a-select
            v-model:value="pictureForm.tags"
            :options="tagOptions"
            mode="tags"
            placeholder="请输入标签"
            allow-clear
          />
        </a-form-item>

        <a-button type="primary" html-type="submit" size="large" block :loading="submitting">
          {{ isEdit ? '保存修改' : '创建' }}
        </a-button>
      </a-form>

      <a-empty v-else class="form-empty" description="上传图片后填写更多信息" />
    </div>
  </section>
</template>

<style scoped>
.add-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.page-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: 24px;
  font-weight: 800;
}

.page-card {
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.space-tip {
  margin-bottom: 8px;
}

.picture-form {
  margin-top: 24px;
}

.upload-tabs {
  margin-bottom: 4px;
}

.edit-bar {
  display: flex;
  justify-content: center;
  margin: 16px 0 0;
}

.form-empty {
  margin-top: 24px;
  padding: 24px 0;
}

@media (max-width: 768px) {
  .add-page {
    padding: 8px 0 24px;
  }

  .page-card {
    padding: 16px;
  }
}
</style>
