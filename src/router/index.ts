import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue'
import TabsLayout from '../views/TabsLayout.vue'
import OpenDataPage from '../views/OpenDataPage.vue'
import AboutPage from '../views/AboutPage.vue'

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/tabs/dashboard' },
  {
    path: '/tabs',
    component: TabsLayout,
    children: [
      { path: '', redirect: '/tabs/dashboard' },
      { path: 'dashboard', name: 'Dashboard', component: HomePage },
      { path: 'open-data', name: 'Forecast', component: OpenDataPage },
      { path: 'about', name: 'About', component: AboutPage },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
