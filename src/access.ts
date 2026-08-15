import { message } from 'ant-design-vue'
import router from '@/router'
import { useLoginUserStore } from '@/stores/loginUser'

let firstFetchLoginUser = true

const adminOnlyPaths = ['/admin', '/add_picture/batch']

router.beforeEach(async (to) => {
  const loginUserStore = useLoginUserStore()
  let loginUser = loginUserStore.loginUser
  // 首次进入页面时，先等待后端返回登录用户信息再校验权限
  if (firstFetchLoginUser) {
    await loginUserStore.fetchLoginUser()
    loginUser = loginUserStore.loginUser
    firstFetchLoginUser = false
  }

  if (adminOnlyPaths.some((prefix) => to.path.startsWith(prefix))) {
    if (!loginUser.id || loginUser.userRole !== 'admin') {
      message.error('没有权限，请先登录管理员账号')
      return {
        path: '/user/login',
        query: { redirect: to.fullPath },
      }
    }
  }

  return true
})
