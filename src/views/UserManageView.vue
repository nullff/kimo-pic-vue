<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { PlusOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { FormInstance, TableColumnsType } from 'ant-design-vue'
import { addUser, deleteUser, listUserVoByPage, updateUser } from '@/api/userController'
import { useElementSize } from '@/composables/useElementSize'
import { useLoginUserStore } from '@/stores/loginUser'

const loginUserStore = useLoginUserStore()
const loading = ref(false)
const dataList = ref<API.UserVO[]>([])
const total = ref(0)
const failedAvatarIds = ref(new Set<string | number>())
const tableWrapperRef = ref<HTMLDivElement | null>(null)
const { height: tableAreaHeight } = useElementSize(tableWrapperRef)

const tableScrollY = computed(() => Math.max(tableAreaHeight.value - 120, 160))

const searchParams = reactive<API.UserQueryRequest>({
  current: 1,
  pageSize: 10,
})

const columns: TableColumnsType = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '账号', dataIndex: 'userAccount', key: 'userAccount', width: 140 },
  { title: '用户名', dataIndex: 'userName', key: 'userName', width: 120 },
  { title: '头像', dataIndex: 'userAvatar', key: 'userAvatar', width: 80 },
  { title: '简介', dataIndex: 'userProfile', key: 'userProfile', ellipsis: true },
  { title: '用户角色', dataIndex: 'userRole', key: 'userRole', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '操作', key: 'action', width: 140 },
]

const pagination = computed(() => ({
  current: searchParams.current ?? 1,
  pageSize: searchParams.pageSize ?? 10,
  total: total.value,
  showSizeChanger: true,
  showTotal: (t: number) => `共 ${t} 条`,
}))

async function fetchData() {
  loading.value = true
  try {
    const res = await listUserVoByPage({ ...searchParams })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = Number(res.data.data.total ?? 0)
      failedAvatarIds.value = new Set()
    } else {
      message.error(`获取数据失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}

function doSearch() {
  searchParams.current = 1
  fetchData()
}

function doReset() {
  searchParams.id = undefined
  searchParams.userAccount = undefined
  searchParams.userName = undefined
  searchParams.userProfile = undefined
  searchParams.userRole = undefined
  searchParams.current = 1
  fetchData()
}

function doTableChange(page: { current?: number; pageSize?: number }) {
  searchParams.current = page.current ?? 1
  searchParams.pageSize = page.pageSize ?? 10
  fetchData()
}

const isModalOpen = ref(false)
const isEdit = ref(false)
const modalSubmitting = ref(false)
const formRef = ref<FormInstance>()

const formState = reactive({
  id: undefined as number | undefined,
  userAccount: '',
  userName: '',
  userAvatar: '',
  userProfile: '',
  userRole: 'user',
})
const avatarPreviewFailed = ref(false)

const previewAvatar = computed(() =>
  avatarPreviewFailed.value ? undefined : formState.userAvatar || undefined,
)

watch(
  () => formState.userAvatar,
  () => {
    avatarPreviewFailed.value = false
  },
)

function handleAvatarError(id?: string | number) {
  if (id === undefined) {
    return
  }
  const next = new Set(failedAvatarIds.value)
  next.add(id)
  failedAvatarIds.value = next
}

function openAdd() {
  isEdit.value = false
  formState.id = undefined
  formState.userAccount = ''
  formState.userName = ''
  formState.userAvatar = ''
  formState.userProfile = ''
  formState.userRole = 'user'
  isModalOpen.value = true
}

function openEdit(record: API.UserVO) {
  isEdit.value = true
  formState.id = record.id
  formState.userAccount = record.userAccount ?? ''
  formState.userName = record.userName ?? ''
  formState.userAvatar = record.userAvatar ?? ''
  formState.userProfile = record.userProfile ?? ''
  formState.userRole = record.userRole ?? 'user'
  isModalOpen.value = true
}

async function handleModalOk() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  modalSubmitting.value = true
  try {
    if (isEdit.value) {
      const res = await updateUser({
        id: formState.id!,
        userName: formState.userName,
        userAvatar: formState.userAvatar,
        userProfile: formState.userProfile,
        userRole: formState.userRole,
      })
      if (res.data.code === 0) {
        message.success('修改成功')
        isModalOpen.value = false
        fetchData()
        if (formState.id === loginUserStore.loginUser.id) {
          loginUserStore.fetchLoginUser()
        }
      } else {
        message.error(`修改失败，${res.data.message ?? '未知错误'}`)
      }
    } else {
      const res = await addUser({
        userAccount: formState.userAccount,
        userName: formState.userName,
        userAvatar: formState.userAvatar,
        userProfile: formState.userProfile,
        userRole: formState.userRole,
      })
      if (res.data.code === 0 && res.data.data) {
        message.success('新增成功')
        isModalOpen.value = false
        fetchData()
      } else {
        message.error(`新增失败，${res.data.message ?? '未知错误'}`)
      }
    }
  } finally {
    modalSubmitting.value = false
  }
}

async function doDelete(id?: number) {
  if (!id) {
    return
  }
  const res = await deleteUser({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    fetchData()
  } else {
    message.error(`删除失败，${res.data.message ?? '未知错误'}`)
  }
}

function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value))
}

onMounted(fetchData)
</script>

<template>
  <section class="manage-page">
    <div class="manage-card">
      <div class="manage-header">
        <div>
          <h1 class="manage-title">用户管理</h1>
          <p class="manage-desc">维护云图库的用户账号与角色</p>
        </div>
        <a-button type="primary" @click="openAdd">
          <template #icon>
            <PlusOutlined />
          </template>
          新增用户
        </a-button>
      </div>

      <a-form layout="inline" :model="searchParams" class="search-form" @finish="doSearch">
        <a-form-item label="账号">
          <a-input v-model:value="searchParams.userAccount" placeholder="输入账号" allow-clear />
        </a-form-item>
        <a-form-item label="用户名">
          <a-input v-model:value="searchParams.userName" placeholder="输入用户名" allow-clear />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit">
            <template #icon>
              <SearchOutlined />
            </template>
            搜索
          </a-button>
        </a-form-item>
        <a-form-item>
          <a-button @click="doReset">重置</a-button>
        </a-form-item>
      </a-form>

      <div ref="tableWrapperRef" class="table-wrapper">
        <a-table
          :columns="columns"
          :data-source="dataList"
          :loading="loading"
          :pagination="pagination"
          :scroll="{ x: 900, y: tableScrollY }"
          row-key="id"
          @change="doTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'userAvatar'">
              <a-avatar
                v-if="!record.userAvatar || failedAvatarIds.has(record.id)"
                :size="40"
                class="avatar-fallback"
              >
                <template #icon>
                  <UserOutlined />
                </template>
              </a-avatar>
              <a-avatar
                v-else
                :size="40"
                :src="record.userAvatar"
                @loadError="handleAvatarError(record.id)"
              />
            </template>

            <template v-else-if="column.dataIndex === 'userRole'">
              <a-tag v-if="record.userRole === 'admin'" color="green">管理员</a-tag>
              <a-tag v-else color="blue">普通用户</a-tag>
            </template>

            <template v-else-if="column.dataIndex === 'createTime'">
              {{ formatDateTime(record.createTime) }}
            </template>

            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="openEdit(record)">编辑</a-button>
                <a-popconfirm title="确定删除该用户吗？" @confirm="doDelete(record.id)">
                  <a-button type="link" size="small" danger>删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <a-modal
      v-model:open="isModalOpen"
      :title="isEdit ? '编辑用户' : '新增用户'"
      :confirm-loading="modalSubmitting"
      destroy-on-close
      @ok="handleModalOk"
    >
      <a-form ref="formRef" :model="formState" name="userForm" layout="vertical">
        <a-form-item
          label="账号"
          name="userAccount"
          :rules="[{ required: true, message: '请输入账号' }]"
        >
          <a-input
            v-model:value="formState.userAccount"
            placeholder="请输入账号"
            :disabled="isEdit"
          />
        </a-form-item>

        <a-form-item
          label="用户名"
          name="userName"
          :rules="[{ required: true, message: '请输入用户名' }]"
        >
          <a-input v-model:value="formState.userName" placeholder="请输入用户名" />
        </a-form-item>

        <a-form-item label="头像 URL" name="userAvatar">
          <div class="avatar-field">
            <a-input
              v-model:value="formState.userAvatar"
              placeholder="https://example.com/avatar.png"
              allow-clear
            />
            <a-avatar
              :size="48"
              :src="previewAvatar"
              class="avatar-preview"
              @loadError="avatarPreviewFailed = true"
            >
              <template #icon>
                <UserOutlined />
              </template>
            </a-avatar>
          </div>
        </a-form-item>

        <a-form-item label="简介" name="userProfile">
          <a-textarea
            v-model:value="formState.userProfile"
            placeholder="请输入用户简介"
            :rows="3"
            show-count
            :maxlength="200"
          />
        </a-form-item>

        <a-form-item
          label="用户角色"
          name="userRole"
          :rules="[{ required: true, message: '请选择用户角色' }]"
        >
          <a-select v-model:value="formState.userRole">
            <a-select-option value="user">普通用户</a-select-option>
            <a-select-option value="admin">管理员</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </section>
</template>

<style scoped>
.manage-page {
  height: calc(100vh - 206px);
  padding: 8px 0;
}

.manage-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.table-wrapper {
  flex: 1;
  min-height: 0;
}

.manage-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.manage-title {
  margin: 0 0 6px;
  color: #0e2a47;
  font-size: 22px;
  font-weight: 800;
}

.manage-desc {
  margin: 0;
  color: #4d6480;
  font-size: 14px;
}

.search-form {
  margin-bottom: 20px;
  padding: 16px;
  background: #f7fbff;
  border-radius: 14px;
}

.avatar-fallback {
  background: linear-gradient(135deg, #35c4f0, #2e6be6);
}

.avatar-field {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar-preview {
  flex-shrink: 0;
  background: linear-gradient(135deg, #35c4f0, #2e6be6);
}

@media (max-width: 768px) {
  .manage-page {
    height: calc(100vh - 280px);
  }

  .manage-card {
    padding: 16px;
  }

  .manage-header {
    align-items: center;
    margin-bottom: 12px;
  }

  .manage-title {
    font-size: 18px;
  }

  .manage-desc {
    display: none;
  }

  .search-form {
    margin-bottom: 12px;
    padding: 12px;
  }

  .search-form :deep(.ant-form-item) {
    margin-bottom: 8px;
  }
}
</style>
