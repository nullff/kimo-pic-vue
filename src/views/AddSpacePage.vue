<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  addSpace,
  getSpaceVoById,
  listSpaceLevel,
  updateSpace,
} from '@/api/spaceController'
import {
  SPACE_LEVEL_ENUM,
  SPACE_LEVEL_OPTIONS,
  SPACE_TYPE_ENUM,
  SPACE_TYPE_MAP,
} from '@/constants/space'
import { useLoginUserStore } from '@/stores/loginUser'
import { formatSize } from '@/utils'

const route = useRoute()
const router = useRouter()
const loginUserStore = useLoginUserStore()

const loading = ref(false)
const oldSpace = ref<API.SpaceVO>()
const spaceLevelList = ref<API.SpaceLevel[]>([])

const isEdit = computed(() => Boolean(route.query.id))
const isAdmin = computed(() => loginUserStore.loginUser.userRole === 'admin')
const spaceType = computed(() => {
  if (route.query?.type) {
    return Number(route.query.type)
  }
  return formData.spaceType ?? SPACE_TYPE_ENUM.PRIVATE
})
const pageTitle = computed(
  () => `${isEdit.value ? '修改' : '创建'}${SPACE_TYPE_MAP[spaceType.value] ?? '空间'}`,
)

const formData = reactive<API.SpaceAddRequest>({
  spaceName: '',
  spaceLevel: SPACE_LEVEL_ENUM.COMMON,
  spaceType: SPACE_TYPE_ENUM.PRIVATE,
})

const spaceLevelConfig = computed(() =>
  spaceLevelList.value.find((item) => item.value === formData.spaceLevel),
)

async function fetchSpaceLevelList() {
  const res = await listSpaceLevel()
  if (res.data.code === 0 && res.data.data) {
    spaceLevelList.value = res.data.data
  } else {
    message.error(`加载空间级别失败，${res.data.message ?? '未知错误'}`)
  }
}

async function getOldSpace() {
  const id = route.query.id
  if (!id) {
    return
  }
  try {
    const res = await getSpaceVoById({ id: id as unknown as number })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      oldSpace.value = data
      formData.spaceName = data.spaceName ?? ''
      formData.spaceLevel = data.spaceLevel ?? SPACE_LEVEL_ENUM.COMMON
      formData.spaceType = data.spaceType ?? SPACE_TYPE_ENUM.PRIVATE
    } else {
      message.error(`获取空间信息失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('获取空间信息失败')
  }
}

async function handleSubmit() {
  loading.value = true
  try {
    const spaceId = oldSpace.value?.id
    if (spaceId) {
      const res = await updateSpace({
        id: spaceId,
        spaceName: formData.spaceName,
        spaceLevel: formData.spaceLevel,
        maxSize: Number(spaceLevelConfig.value?.maxSize ?? oldSpace.value?.maxSize),
        maxCount: Number(spaceLevelConfig.value?.maxCount ?? oldSpace.value?.maxCount),
      })
      if (res.data.code === 0 && res.data.data) {
        message.success('操作成功')
        router.push({ path: `/space/${spaceId}` })
      } else {
        message.error(`操作失败，${res.data.message ?? '未知错误'}`)
      }
    } else {
      const res = await addSpace({
        spaceName: formData.spaceName,
        spaceLevel: formData.spaceLevel,
        spaceType: spaceType.value,
      })
      if (res.data.code === 0 && res.data.data) {
        message.success('创建成功')
        router.push({ path: `/space/${res.data.data}` })
      } else {
        message.error(`创建失败，${res.data.message ?? '未知错误'}`)
      }
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSpaceLevelList()
  getOldSpace()
})
</script>

<template>
  <section class="add-space-page">
    <h2 class="page-title">{{ pageTitle }}</h2>

    <div class="page-card">
      <a-form layout="vertical" :model="formData" @finish="handleSubmit">
        <a-form-item
          label="空间名称"
          name="spaceName"
          :rules="[{ required: true, message: '请输入空间名称' }]"
        >
          <a-input
            v-model:value="formData.spaceName"
            placeholder="请输入空间名称"
            allow-clear
          />
        </a-form-item>

        <a-form-item
          label="空间级别"
          name="spaceLevel"
          :rules="[{ required: true, message: '请选择空间级别' }]"
        >
          <a-select
            v-model:value="formData.spaceLevel"
            :options="SPACE_LEVEL_OPTIONS"
            placeholder="请选择空间级别"
            style="width: 100%"
          />
        </a-form-item>

        <template v-if="isEdit && isAdmin">
          <a-form-item label="空间容量上限" name="maxSize">
            <a-input
              :value="formatSize(Number(spaceLevelConfig?.maxSize ?? oldSpace?.maxSize))"
              disabled
            />
          </a-form-item>

          <a-form-item label="图片数量上限" name="maxCount">
            <a-input
              :value="String(spaceLevelConfig?.maxCount ?? oldSpace?.maxCount ?? '')"
              disabled
            />
          </a-form-item>

          <a-typography-paragraph type="secondary" class="capacity-tip">
            容量与图片数量上限随空间级别自动匹配，如需扩容请联系管理员。
          </a-typography-paragraph>
        </template>

        <a-button type="primary" html-type="submit" block :loading="loading">
          {{ isEdit ? '保存修改' : '创建空间' }}
        </a-button>
      </a-form>
    </div>

    <a-card class="level-card" title="空间级别介绍">
      <a-typography-paragraph class="level-tip">
        * 目前仅支持开通普通版，如需升级空间，请联系管理员。
      </a-typography-paragraph>
      <a-typography-paragraph v-for="spaceLevel in spaceLevelList" :key="spaceLevel.value">
        {{ spaceLevel.text }}：大小 {{ formatSize(Number(spaceLevel.maxSize)) }}，数量
        {{ spaceLevel.maxCount }}
      </a-typography-paragraph>
    </a-card>
  </section>
</template>

<style scoped>
.add-space-page {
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

.level-card {
  margin-top: 16px;
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.level-card :deep(.ant-card-head-title) {
  color: #0e2a47;
  font-weight: 700;
}

.level-tip {
  color: #4d6480;
}

.capacity-tip {
  margin-top: -8px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .add-space-page {
    padding: 8px 0 24px;
  }

  .page-card {
    padding: 16px;
  }
}
</style>
