import axios from 'axios'
import { message } from 'ant-design-vue'

const myAxios = axios.create({
  baseURL: '',
  timeout: 60000,
  withCredentials: true,
})

myAxios.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
)

myAxios.interceptors.response.use(
  (response) => {
    const { data } = response
    if (data && data.code === 40100) {
      const responseUrl: string = response.request?.responseURL ?? ''
      if (
        !responseUrl.includes('user/get/login') &&
        !window.location.pathname.includes('/user/login')
      ) {
        message.warning('请先登录')
        window.location.href = `/user/login?redirect=${encodeURIComponent(window.location.href)}`
      }
    }
    return response
  },
  (error) => Promise.reject(error),
)

export default myAxios
