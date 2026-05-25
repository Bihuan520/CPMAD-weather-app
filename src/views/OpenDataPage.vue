<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ pageTitle }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="onRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="header-row">
        <div>
          <h2>{{ sectionTitle }}</h2>
          <p class="muted">更新時間：{{ updatedAtText }}</p>
        </div>
      </div>

      <ion-item>
        <ion-label>查詢資料</ion-label>
        <ion-select v-model="selectedDataset" interface="popover" placeholder="請選擇資料類型">
          <ion-select-option v-for="option in datasetOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <div v-if="loading" class="muted">讀取中…</div>

      <template v-else>
        <template v-if="selectedDataset === 'forecast'">
          <ion-item>
            <ion-label>選擇縣市</ion-label>
            <ion-select v-model="selectedCity" interface="popover" placeholder="請選擇縣市">
              <ion-select-option v-for="city in cities" :key="city" :value="city">{{ city }}</ion-select-option>
            </ion-select>
          </ion-item>

          <div v-if="!selectedCity" class="muted">請先從上方選擇縣市以查看詳細預報。</div>

          <ion-card v-for="item in forecastItems" :key="item.id" class="weather-card">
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
        </template>

        <template v-else-if="selectedDataset === 'warning'">
          <div v-if="warningItems.length === 0" class="empty-state">目前沒有天氣警特報。</div>
          <ion-card v-for="item in warningItems" :key="item.id" class="weather-card">
            <ion-card-header>
              <ion-card-title>{{ item.title }}</ion-card-title>
              <ion-card-subtitle>發布時間：{{ item.issueTime || '-' }}</ion-card-subtitle>
            </ion-card-header>
            <ion-card-content>
              <p class="warning-line">特報類型：{{ item.phenomena || '-' }} {{ item.significance || '' }}</p>
              <p class="warning-line">有效期間：{{ item.validStartTime || '-' }} ～ {{ item.validEndTime || '-' }}</p>
              <p class="warning-line">影響區域：{{ item.affectedAreas.join('、') || '-' }}</p>
              <pre class="detail-block">{{ item.contentText || '無詳細內容' }}</pre>
            </ion-card-content>
          </ion-card>
        </template>

        <template v-else>
          <div class="muted" v-if="uvDate">資料日期：{{ uvDate }}</div>
          <ion-card v-for="item in uvItems" :key="item.id" class="weather-card">
            <ion-card-header>
              <ion-card-title>{{ item.stationName || item.stationId }}</ion-card-title>
              <ion-card-subtitle>
                {{ item.countyName || '未知縣市' }} · 測站 {{ item.stationId }}
              </ion-card-subtitle>
            </ion-card-header>
            <ion-card-content>
              <p class="warning-line" v-if="item.location">位置：{{ item.location }}</p>
              <div class="uv-row">
                <strong>{{ item.uvIndex }}</strong>
                <span>{{ item.level }}</span>
              </div>
            </ion-card-content>
          </ion-card>
        </template>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import { api, type ForecastResponse, type UvResponse, type WeatherForecastItem, type WeatherWarningItem, type UvItem } from '@/services/api'
import { useWeatherFavoritesStore } from '@/stores/notes'

type DatasetKey = 'forecast' | 'warning' | 'uv'

const datasetOptions = [
  { label: '36小時天氣預報', value: 'forecast' },
  { label: '天氣警特報', value: 'warning' },
  { label: '紫外線指數', value: 'uv' },
] as const

const pageTitle = computed(() => {
  switch (selectedDataset.value) {
    case 'warning':
      return '天氣警特報'
    case 'uv':
      return '紫外線指數'
    default:
      return '天氣預報'
  }
})

const selectedDataset = ref<DatasetKey>('forecast')
const selectedCity = ref<string | null>(null)
const loading = ref(false)
const forecastData = ref<ForecastResponse | null>(null)
const warningData = ref<{ title: string; updatedAt: string; items: WeatherWarningItem[] } | null>(null)
const uvData = ref<UvResponse | null>(null)
const favorites = useWeatherFavoritesStore()

const forecastItems = computed(() => {
  if (!selectedCity.value) return []
  return forecastData.value?.items.filter((item) => item.city === selectedCity.value) ?? []
})

const cities = computed(() => Array.from(new Set(forecastData.value?.items.map((item) => item.city).filter(Boolean) ?? [])).sort())
const warningItems = computed(() => warningData.value?.items ?? [])
const uvItems = computed(() => uvData.value?.items ?? [])

const sectionTitle = computed(() => {
  if (selectedDataset.value === 'warning') return warningData.value?.title ?? '天氣警特報'
  if (selectedDataset.value === 'uv') return uvData.value?.title ?? '紫外線指數'
  return forecastData.value?.title ?? '中央氣象署天氣預報'
})

const updatedAt = computed(() => {
  if (selectedDataset.value === 'warning') return warningData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'uv') return uvData.value?.updatedAt ?? ''
  return forecastData.value?.updatedAt ?? ''
})

const updatedAtText = computed(() => (updatedAt.value ? new Date(updatedAt.value).toLocaleString('zh-TW') : '-'))
const uvDate = computed(() => uvData.value?.date ?? '')

async function load() {
  loading.value = true
  try {
    if (selectedDataset.value === 'forecast') {
      forecastData.value = await api.getForecast()
      selectedCity.value = selectedCity.value && cities.value.includes(selectedCity.value) ? selectedCity.value : null
      if (!selectedCity.value) {
        selectedCity.value = cities.value[0] ?? null
      }
      warningData.value = null
      uvData.value = null
      return
    }

    if (selectedDataset.value === 'warning') {
      warningData.value = await api.getWeatherWarnings()
      forecastData.value = null
      uvData.value = null
      selectedCity.value = null
      return
    }

    uvData.value = await api.getUvIndex()
    forecastData.value = null
    warningData.value = null
    selectedCity.value = null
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

watch(selectedDataset, () => {
  load()
})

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

.weather-temp,
.uv-row {
  display: flex;
  gap: 8px;
  align-items: baseline;
  font-size: 28px;
}

.warning-line {
  margin: 0 0 8px;
}

.detail-block {
  white-space: pre-wrap;
  background: rgba(255, 255, 255, 0.06);
  padding: 12px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.6;
}

.empty-state {
  padding: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  color: var(--ion-color-medium);
}

.muted {
  color: var(--ion-color-primary-tint);
}
</style>
