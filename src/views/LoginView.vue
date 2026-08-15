<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { userLogin } from '@/api/userController'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const route = useRoute()
const loginUserStore = useLoginUserStore()
const submitting = ref(false)

const formState = reactive<API.UserLoginRequest>({
  userAccount: '',
  userPassword: '',
})

async function handleSubmit(values: API.UserLoginRequest) {
  submitting.value = true
  try {
    const res = await userLogin(values)
    if (res.data.code === 0 && res.data.data) {
      await loginUserStore.fetchLoginUser()
      message.success('登录成功')
      const redirect =
        typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
          ? route.query.redirect
          : '/'
      router.push({ path: redirect, replace: true })
    } else {
      message.error(`登录失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="auth-card">
      <p class="auth-eyebrow">KIMOJU · 云图库</p>
      <h1 class="auth-title">欢迎回来</h1>
      <p class="auth-desc">登录后即可管理你的云端图片</p>

      <a-form :model="formState" name="userLogin" autocomplete="off" @finish="handleSubmit">
        <a-form-item name="userAccount" :rules="[{ required: true, message: '请输入账号' }]">
          <a-input
            v-model:value="formState.userAccount"
            size="large"
            placeholder="请输入账号"
            allow-clear
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item
          name="userPassword"
          :rules="[
            { required: true, message: '请输入密码' },
            { min: 8, message: '密码不能小于 8 位' },
          ]"
        >
          <a-input-password
            v-model:value="formState.userPassword"
            size="large"
            placeholder="请输入密码"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <div class="auth-tips">
          还没有账号？
          <RouterLink to="/user/register">去注册</RouterLink>
        </div>

        <a-button type="primary" html-type="submit" size="large" block :loading="submitting">
          登录
        </a-button>
      </a-form>
    </div>
  </section>
</template>

<style scoped>
.auth-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 62vh;
  padding: 24px 0;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px 36px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid #e8f1fb;
  border-radius: 24px;
  box-shadow: 0 12px 32px rgba(46, 107, 230, 0.1);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.auth-eyebrow {
  margin: 0 0 10px;
  color: #2e6be6;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-align: center;
}

.auth-title {
  margin: 0 0 8px;
  color: #0e2a47;
  font-size: 26px;
  font-weight: 800;
  text-align: center;
}

.auth-desc {
  margin: 0 0 28px;
  color: #4d6480;
  font-size: 14px;
  text-align: center;
}

.auth-tips {
  margin: -8px 0 20px;
  color: #4d6480;
  font-size: 14px;
  text-align: right;
}

.auth-tips a {
  color: #2e6be6;
  font-weight: 500;
}
</style>
