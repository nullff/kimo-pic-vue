<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { userRegister } from '@/api/userController'

const router = useRouter()
const submitting = ref(false)

const formState = reactive<API.UserRegisterRequest>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
})

function validateConfirmPassword(_rule: unknown, value: string) {
  if (!value) {
    return Promise.reject('请输入确认密码')
  }
  if (value !== formState.userPassword) {
    return Promise.reject('两次输入的密码不一致')
  }
  return Promise.resolve()
}

async function handleSubmit(values: API.UserRegisterRequest) {
  submitting.value = true
  try {
    const res = await userRegister(values)
    if (res.data.code === 0 && res.data.data) {
      message.success('注册成功')
      router.push({ path: '/user/login', replace: true })
    } else {
      message.error(`注册失败，${res.data.message ?? '未知错误'}`)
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
      <h1 class="auth-title">创建账号</h1>
      <p class="auth-desc">注册后即可把图片存进云端图库</p>

      <a-form :model="formState" name="userRegister" autocomplete="off" @finish="handleSubmit">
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
            placeholder="请输入密码（不少于 8 位）"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item
          name="checkPassword"
          :rules="[{ required: true, validator: validateConfirmPassword, trigger: 'change' }]"
        >
          <a-input-password
            v-model:value="formState.checkPassword"
            size="large"
            placeholder="请再次输入密码"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <div class="auth-tips">
          已有账号？
          <RouterLink to="/user/login">去登录</RouterLink>
        </div>

        <a-button type="primary" html-type="submit" size="large" block :loading="submitting">
          注册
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
