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
  {
    path: '/admin/spaceManage',
    name: 'spaceManage',
    component: () => import('@/views/admin/SpaceManagePage.vue'),
  },
  {
    path: '/add_space',
    name: 'addSpace',
    component: () => import('@/views/AddSpacePage.vue'),
  },
  {
    path: '/my_space',
    name: 'mySpace',
    component: () => import('@/views/MySpacePage.vue'),
  },
  {
    path: '/space/:id',
    name: 'spaceDetail',
    component: () => import('@/views/SpaceDetailPage.vue'),
    props: true,
  },
  {
    path: '/spaceUserManage/:id',
    name: 'spaceUserManage',
    component: () => import('@/views/SpaceUserManagePage.vue'),
    props: true,
  },
  {
    path: '/search_picture',
    name: 'searchPicture',
    component: () => import('@/views/SearchPicturePage.vue'),
  },
  {
    path: '/space_analyze',
    name: 'spaceAnalyze',
    component: () => import('@/views/SpaceAnalyzePage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
