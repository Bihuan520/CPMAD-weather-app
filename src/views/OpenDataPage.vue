<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>天氣預報</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="onRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="header-row">
        <div>
          <h2>{{ forecastTitle }}</h2>
          <p class="muted">更新時間：{{ updatedAtText }}</p>
        </div>
      </div>

      <div v-if="loading">讀取中…</div>

      <ion-card v-for="item in items" :key="item.id" class="weather-card">
        <ion-card-header>
          <ion-card-title>{{ item.city }}</ion-card-title>
          <ion-card-subtitle>{{ item.station }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <div class="weather-summary">
            <div>
              <div class="weather-state">{{ item.currentWeather.description }}</div>
              <div class="muted">降雨機率 {{ item.currentWeather.pop }}%</div>
            </div>
            <div class="weather-temp">
              <strong>{{ item.currentWeather.maxTemp }}°</strong>
              <span>{{ item.currentWeather.minTemp }}°</span>
            </div>
          </div>

          <ion-list lines="none">
            <ion-item v-for="period in item.periods" :key="`${item.id}-${period.startTime}`">
              <ion-label>
                <h3>{{ period.startTime }} - {{ period.endTime }}</h3>
                <p>{{ period.description }} · 降雨 {{ period.pop }}%</p>
              </ion-label>
            </ion-item>
          </ion-list>

          <ion-button expand="block" @click="addFavorite(item)">關注這個城市</ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import { api } from '@/services/api'
import { useWeatherFavoritesStore } from '@/stores/notes'

type WeatherForecastItem = {
  id: string
  city: string
  station: string
  district: string
  currentWeather: {
    startTime: string
    endTime: string
    description: string
    pop: string
    minTemp: string
    maxTemp: string
    comfort: string
  }
  periods: Array<{
    startTime: string
    endTime: string
    description: string
    pop: string
    minTemp: string
    maxTemp: string
    comfort: string
  }>
}

const items = ref<WeatherForecastItem[]>([])
const loading = ref(false)
const forecastTitle = ref('')
const updatedAt = ref('')
const favorites = useWeatherFavoritesStore()

const updatedAtText = computed(() => (updatedAt.value ? new Date(updatedAt.value).toLocaleString('zh-TW') : '-'))

async function load() {
  loading.value = true
  try {
    const res = await api.getForecast()
    items.value = res?.items ?? []
    forecastTitle.value = res?.title ?? '中央氣象署天氣預報'
    updatedAt.value = res?.updatedAt ?? ''
  } finally {
    loading.value = false
  }
}

async function addFavorite(item: WeatherForecastItem) {
  await favorites.create({
    city: item.city,
    district: item.district,
    note: `${item.currentWeather.description}，降雨機率 ${item.currentWeather.pop}%`,
  })
  alert('已加入關注城市')
}

function onRefresh(e: any) {
  load().then(() => e.detail.complete())
}

onMounted(load)
</script>

<style scoped>
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.weather-card {
  margin-bottom: 16px;
}

.weather-summary {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 12px;
}

.weather-state {
  font-size: 18px;
  font-weight: 700;
}

.weather-temp {
  display: flex;
  gap: 8px;
  align-items: baseline;
  font-size: 28px;
}

.muted {
  color: var(--ion-color-primary-tint);
}
</style>