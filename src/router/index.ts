import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/views/AboutView.vue'),
  },
  {
    path: '/add_picture',
    name: 'addPicture',
    component: () => import('@/views/AddPicturePage.vue'),
  },
  {
    path: '/add_picture/batch',
    name: 'addPictureBatch',
    component: () => import('@/views/AddPictureBatchPage.vue'),
  },
  {
    path: '/picture/:id',
    name: 'pictureDetail',
    component: () => import('@/views/PictureDetailView.vue'),
    props: true,
  },
  {
    path: '/user/login',
    name: 'userLogin',
    component: () => import('@/views/LoginView.vue'),
  },
  {
    path: '/user/register',
    name: 'userRegister',
    component: () => import('@/views/RegisterView.vue'),
  },
  {
    path: '/admin/userManage',
    name: 'userManage',
    component: () => import('@/views/UserManageView.vue'),
  },
  {
    path: '/admin/pictureManage',
    name: 'pictureManage',
    component: () => import('@/views/admin/PictureManagePage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
