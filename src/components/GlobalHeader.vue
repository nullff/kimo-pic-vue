<script setup lang="ts">
import { computed, h, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { HomeOutlined, LogoutOutlined, PictureOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { MenuProps } from 'ant-design-vue'
import logoUrl from '@/assets/logo.png'
import { userLogout } from '@/api/userController'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const loginUserStore = useLoginUserStore()

const current = shallowRef<string[]>([])
const avatarFailed = ref(false)

const userAvatar = computed(() =>
  avatarFailed.value ? undefined : loginUserStore.loginUser.userAvatar || undefined,
)

watch(
  () => loginUserStore.loginUser.userAvatar,
  () => {
    avatarFailed.value = false
  },
)

const originItems: MenuProps['items'] = [
  {
    key: '/',
    icon: () => h(HomeOutlined),
    label: '首页',
    title: '首页',
  },
  {
    key: '/about',
    label: '关于',
    title: '关于',
  },
  {
    key: '/add_picture',
    icon: () => h(PictureOutlined),
    label: '创建图片',
    title: '创建图片',
  },
  {
    key: '/admin/userManage',
    label: '用户管理',
    title: '用户管理',
  },
  {
    key: '/admin/pictureManage',
    label: '图片管理',
    title: '图片管理',
  },
  {
    key: '/admin/spaceManage',
    label: '空间管理',
    title: '空间管理',
  },
  {
    key: 'github',
    label: h(
      'a',
      { href: 'https://github.com/nullff', target: '_blank', rel: 'noopener noreferrer' },
      'KIMOJU',
    ),
    title: 'KIMOJU',
  },
]

const items = computed<MenuProps['items']>(() => {
  const loginUser = loginUserStore.loginUser
  return originItems?.filter((menu) => {
    const key = typeof menu?.key === 'string' ? menu.key : ''
    if (key.startsWith('/admin')) {
      return loginUser.userRole === 'admin'
    }
    return true
  })
})

router.afterEach((to) => {
  current.value = [to.path]
})

function doMenuClick({ key }: { key: string }) {
  if (key.startsWith('/')) {
    router.push({ path: key })
  }
}

function goLogin() {
  router.push({ path: '/user/login' })
}

function goMySpace() {
  router.push({ path: '/my_space' })
}

async function doLogout() {
  const res = await userLogout()
  if (res.data.code === 0) {
    loginUserStore.setLoginUser({ userName: '未登录' })
    message.success('退出登录成功')
    router.push({ path: '/user/login' })
  } else {
    message.error(`退出登录失败，${res.data.message ?? '未知错误'}`)
  }
}
</script>

<template>
  <div id="globalHeader" class="header-inner">
    <RouterLink to="/" class="brand">
      <img class="brand-logo" :src="logoUrl" alt="云图库 logo" />
      <span class="brand-title">云图库</span>
    </RouterLink>

    <nav class="nav" aria-label="主导航">
      <a-menu
        v-model:selectedKeys="current"
        mode="horizontal"
        :items="items"
        @click="doMenuClick"
      />
    </nav>

    <div class="user-login-status">
      <a-dropdown v-if="loginUserStore.loginUser.id" placement="bottomRight">
        <div class="user-chip">
          <a-avatar
            :size="28"
            class="user-avatar"
            :src="userAvatar"
            @loadError="avatarFailed = true"
          >
            <template #icon>
              <UserOutlined />
            </template>
          </a-avatar>
          <span class="user-name">{{ loginUserStore.loginUser.userName ?? '无名' }}</span>
        </div>
        <template #overlay>
          <a-menu>
            <a-menu-item key="mySpace" @click="goMySpace">
              <UserOutlined />
              我的空间
            </a-menu-item>
            <a-menu-item key="logout" @click="doLogout">
              <LogoutOutlined />
              退出登录
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
      <a-button v-else type="primary" @click="goLogin">登录</a-button>
    </div>
  </div>
</template>

<style scoped>
.header-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(46, 107, 230, 0.08);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  text-decoration: none;
  border-radius: 8px;
}

.brand:focus-visible {
  outline: 2px solid #2e6be6;
  outline-offset: 4px;
}

.brand-logo {
  height: 44px;
  width: auto;
}

.brand-title {
  color: #0e2a47;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.nav {
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav::-webkit-scrollbar {
  display: none;
}

.nav :deep(.ant-menu) {
  background: transparent;
  border-bottom: none;
}

.nav :deep(.ant-menu-item) {
  color: #4d6480;
}

.nav :deep(.ant-menu-item:hover) {
  color: #2e6be6;
}

.nav :deep(.ant-menu-item-selected) {
  color: #2e6be6;
  font-weight: 600;
}

.user-login-status {
  flex-shrink: 0;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-avatar {
  background: linear-gradient(135deg, #35c4f0, #2e6be6);
}

.user-name {
  color: #0e2a47;
  font-weight: 500;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 8px 16px;
    padding: 10px 12px;
  }

  .nav {
    order: 3;
    flex-basis: 100%;
  }
}
</style>
