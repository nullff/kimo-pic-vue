<script setup lang="ts">
import { h, ref } from 'vue'
import { useRouter } from 'vue-router'
import { PictureOutlined, UserOutlined } from '@ant-design/icons-vue'
import type { MenuProps } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const loginUserStore = useLoginUserStore()

const menuItems: MenuProps['items'] = [
  {
    key: '/',
    icon: () => h(PictureOutlined),
    label: '公共图库',
  },
  {
    key: '/my_space',
    icon: () => h(UserOutlined),
    label: '我的空间',
  },
]

const current = ref<string[]>([])

router.afterEach((to) => {
  const path = to.path
  if (path === '/' || (path === '/add_picture' && !to.query.spaceId)) {
    current.value = ['/']
  } else if (
    path === '/my_space' ||
    path.startsWith('/space') ||
    path.startsWith('/add_space') ||
    (path === '/add_picture' && to.query.spaceId)
  ) {
    current.value = ['/my_space']
  } else {
    // 图片详情、关于、管理页等路径保持上一次选中，避免跳转后高亮丢失
  }
})

function doMenuClick({ key }: { key: string }) {
  router.push({ path: key })
}
</script>

<template>
  <a-layout-sider
    v-if="loginUserStore.loginUser.id"
    class="sider"
    width="200"
    breakpoint="lg"
    collapsed-width="0"
  >
    <div class="sider-inner">
      <a-menu
        v-model:selectedKeys="current"
        mode="inline"
        :items="menuItems"
        @click="doMenuClick"
      />
    </div>
  </a-layout-sider>
</template>

<style scoped>
.sider {
  background: rgba(255, 255, 255, 0.78) !important;
  border-right: 1px solid #e8f1fb;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.sider-inner {
  padding: 16px 8px;
}

.sider :deep(.ant-menu) {
  background: transparent;
  border-inline-end: none !important;
}

.sider :deep(.ant-menu-item) {
  color: #4d6480;
  border-radius: 10px;
}

.sider :deep(.ant-menu-item:hover) {
  color: #2e6be6;
}

.sider :deep(.ant-menu-item-selected) {
  color: #2e6be6;
  font-weight: 600;
  background: linear-gradient(90deg, rgba(46, 107, 230, 0.12), rgba(53, 196, 240, 0.08));
}
</style>
