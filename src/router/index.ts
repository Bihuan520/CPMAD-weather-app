import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue'
import TabsLayout from '../views/TabsLayout.vue'
import ForecastPage from '../views/ForecastPage.vue'
import InfoPage from '../views/InfoPage.vue'
import AboutPage from '../views/AboutPage.vue'

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/tabs/dashboard' },
  {
    path: '/tabs',
    component: TabsLayout,
    children: [
      { path: '', redirect: '/tabs/dashboard' },
      { path: 'dashboard', name: 'Dashboard', component: HomePage },
      { path: 'forecast', name: 'Forecast', component: ForecastPage },
      { path: 'ifo', name: 'Info', component: InfoPage },
      { path: 'about', name: 'About', component: AboutPage },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
