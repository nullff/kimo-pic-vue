<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { listSpaceVoByPage } from '@/api/spaceController'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const loginUserStore = useLoginUserStore()

async function checkUserSpace() {
  const loginUser = loginUserStore.loginUser
  if (!loginUser?.id) {
    router.replace('/user/login')
    return
  }
  const res = await listSpaceVoByPage({
    userId: loginUser.id as unknown as number,
    current: 1,
    pageSize: 1,
    spaceType: 0,
  })
  if (res.data.code === 0) {
    const space = res.data.data?.records?.[0]
    if (space?.id) {
      router.replace(`/space/${space.id}`)
    } else {
      router.replace('/add_space')
      message.warn('请先创建空间')
    }
  } else {
    message.error(`加载我的空间失败，${res.data.message ?? '未知错误'}`)
  }
}

onMounted(checkUserSpace)
</script>

<template>
  <div class="my-space-page">
    <p class="redirect-tip">正在跳转，请稍候...</p>
  </div>
</template>

<style scoped>
.my-space-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40vh;
}

.redirect-tip {
  color: #4d6480;
  font-size: 15px;
}
</style>
