<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import {
  addSpaceUser,
  deleteSpaceUser,
  editSpaceUser,
  getSpaceVoById,
  listSpaceUser,
} from '@/api/spaceController'
import { SPACE_ROLE_OPTIONS, SPACE_TYPE_MAP } from '@/constants/space'

const props = defineProps<{ id: string }>()

const space = ref<API.SpaceVO>()
const dataList = ref<API.SpaceUserVO[]>([])
const loading = ref(false)
const formData = reactive<API.SpaceUserAddRequest>({
  spaceRole: 'viewer',
})

const columns = [
  { title: '用户', dataIndex: 'userInfo', key: 'userInfo' },
  { title: '角色', dataIndex: 'spaceRole', key: 'spaceRole' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action' },
]

async function fetchSpaceDetail() {
  const res = await getSpaceVoById({ id: props.id as unknown as number })
  if (res.data.code === 0 && res.data.data) {
    space.value = res.data.data
  } else {
    message.error(`获取空间信息失败，${res.data.message ?? '未知错误'}`)
  }
}

async function fetchData() {
  if (!props.id) {
    return
  }
  loading.value = true
  try {
    const res = await listSpaceUser({ spaceId: props.id as unknown as number })
    if (res.data.code === 0) {
      dataList.value = res.data.data ?? []
    } else {
      message.error(`获取数据失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!props.id || !formData.userId) {
    message.error('请输入用户 id')
    return
  }
  const res = await addSpaceUser({
    spaceId: props.id as unknown as number,
    userId: formData.userId as unknown as number,
    spaceRole: formData.spaceRole,
  })
  if (res.data.code === 0) {
    message.success('添加成功')
    formData.userId = undefined
    fetchData()
  } else {
    message.error(`添加失败，${res.data.message ?? '未知错误'}`)
  }
}

async function editSpaceRole(value: string, record: API.SpaceUserVO) {
  if (!record.id) {
    return
  }
  const res = await editSpaceUser({
    id: record.id as unknown as number,
    spaceRole: value,
  })
  if (res.data.code === 0) {
    message.success('修改成功')
    record.spaceRole = value
  } else {
    message.error(`修改失败，${res.data.message ?? '未知错误'}`)
  }
}

async function doDelete(id?: number) {
  if (!id) {
    return
  }
  const res = await deleteSpaceUser({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    fetchData()
  } else {
    message.error(`删除失败，${res.data.message ?? '未知错误'}`)
  }
}

function formatDateTime(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
}

onMounted(() => {
  fetchSpaceDetail()
  fetchData()
})
</script>

<template>
  <section class="space-user-manage-page">
    <h2 class="page-title">
      {{ space?.spaceName ?? '空间' }}（{{ SPACE_TYPE_MAP[space?.spaceType ?? 0] ?? '私有空间' }}）
    </h2>

    <div class="manage-card">
      <a-form layout="inline" :model="formData" class="add-user-form" @finish="handleSubmit">
        <a-form-item label="用户 id" name="userId">
          <a-input
            v-model:value="formData.userId"
            placeholder="请输入用户 id"
            allow-clear
          />
        </a-form-item>
        <a-form-item label="角色" name="spaceRole">
          <a-select
            v-model:value="formData.spaceRole"
            :options="SPACE_ROLE_OPTIONS"
            placeholder="请选择角色"
            style="min-width: 140px"
          />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit">添加用户</a-button>
        </a-form-item>
      </a-form>

      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        row-key="id"
        :pagination="false"
        class="member-table"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'userInfo'">
            <a-space :size="8">
              <a-avatar :size="28" :src="record.user?.userAvatar || undefined">
                {{ record.user?.userName?.slice(0, 1) }}
              </a-avatar>
              <span>{{ record.user?.userName ?? '未知用户' }}</span>
            </a-space>
          </template>

          <template v-else-if="column.dataIndex === 'spaceRole'">
            <a-select
              :value="record.spaceRole"
              :options="SPACE_ROLE_OPTIONS"
              size="small"
              style="width: 110px"
              @change="(value: string) => editSpaceRole(value, record)"
            />
          </template>

          <template v-else-if="column.dataIndex === 'createTime'">
            {{ formatDateTime(record.createTime) }}
          </template>

          <template v-else-if="column.key === 'action'">
            <a-popconfirm title="确定移除该成员吗？" @confirm="doDelete(record.id)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </template>
        </template>
      </a-table>
    </div>
  </section>
</template>

<style scoped>
.space-user-manage-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.page-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: 24px;
  font-weight: 800;
}

.manage-card {
  padding: 24px 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.add-user-form {
  margin-bottom: 20px;
  padding: 16px;
  background: #f7fbff;
  border-radius: 14px;
}

@media (max-width: 768px) {
  .space-user-manage-page {
    padding: 8px 0 24px;
  }

  .manage-card {
    padding: 16px;
  }

  .page-title {
    font-size: 19px;
  }
}
</style>
