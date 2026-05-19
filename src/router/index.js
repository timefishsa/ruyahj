import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      { path: '', name: 'home', component: () => import('@/pages/HomePage.vue') },
      { path: 'billboards', name: 'billboards', component: () => import('@/pages/BillboardsPage.vue') },
      { path: 'designs', name: 'designs', component: () => import('@/pages/DesignsPage.vue') },
      { path: 'marketing', name: 'marketing', component: () => import('@/pages/MarketingPage.vue') },
      { path: 'about', name: 'about', component: () => import('@/pages/AboutPage.vue') },
    ],
  },
  {
    path: '/filter',
    name: 'filter',
    component: () => import('@/pages/FilterPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
