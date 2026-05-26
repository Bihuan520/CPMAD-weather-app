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

      <template v-else-if="selectedDataset === 'uv'">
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

      <template v-else-if="selectedDataset === 'rain'">
        <ion-card v-for="item in rainItems" :key="item.id" class="weather-card">
          <ion-card-header>
            <ion-card-title>{{ item.stationName }}</ion-card-title>
            <ion-card-subtitle>{{ item.countyName }} {{ item.townName }} · {{ item.stationId }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <p class="warning-line">觀測時間：{{ item.obsTime || '-' }}</p>
            <div class="rain-grid">
              <div>
                <span class="rain-label">現在雨量</span>
                <strong>{{ item.precipitationNow }} mm</strong>
              </div>
              <div>
                <span class="rain-label">1 小時</span>
                <strong>{{ item.precipitation1hr }} mm</strong>
              </div>
              <div>
                <span class="rain-label">24 小時</span>
                <strong>{{ item.precipitation24hr }} mm</strong>
              </div>
            </div>
          </ion-card-content>
        </ion-card>
      </template>

      <template v-else-if="selectedDataset === 'earthquake'">
        <ion-card v-for="item in earthquakeItems" :key="item.id" class="weather-card">
          <ion-card-header>
            <ion-card-title>規模 {{ item.magnitude }} 地震</ion-card-title>
            <ion-card-subtitle>{{ item.originTime || '-' }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <p class="warning-line">震央：{{ item.location || '-' }}</p>
            <p class="warning-line">深度：{{ item.focalDepth || '-' }} 公里</p>
            <p class="warning-line">最大有感區：{{ item.countyName || '-' }} {{ item.areaDesc || '' }}</p>
            <p class="warning-line">報告：{{ item.reportContent || '-' }}</p>
          </ion-card-content>
        </ion-card>
      </template>

      <template v-else-if="selectedDataset === 'observation'">
        <ion-item>
          <ion-label>選擇縣市</ion-label>
          <ion-select v-model="selectedObservationCounty" interface="popover" placeholder="請選擇縣市">
            <ion-select-option v-for="county in observationCounties" :key="county" :value="county">{{ county }}</ion-select-option>
          </ion-select>
        </ion-item>

        <ion-card v-for="item in observationItems" :key="item.id" class="weather-card observation-card">
          <ion-card-header>
            <ion-card-title>{{ item.stationName }}</ion-card-title>
            <ion-card-subtitle>{{ item.countyName }} {{ item.townName }} · {{ item.stationId }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div class="observation-meta">
              <span>觀測時間：{{ item.obsTime || '-' }}</span>
              <span>天氣：{{ item.weather || '-' }}</span>
            </div>
            <div class="metrics-grid">
              <div class="metric-pill accent">
                <span>溫度</span>
                <strong>{{ item.airTemperature || '-' }}°C</strong>
              </div>
              <div class="metric-pill">
                <span>降雨</span>
                <strong>{{ item.precipitation || '-' }} mm</strong>
              </div>
              <div class="metric-pill">
                <span>濕度</span>
                <strong>{{ item.relativeHumidity || '-' }}%</strong>
              </div>
              <div class="metric-pill">
                <span>風速</span>
                <strong>{{ item.windSpeed || '-' }}</strong>
              </div>
            </div>
            <p class="warning-line">風向：{{ item.windDirection || '-' }} · 氣壓：{{ item.airPressure || '-' }}</p>
          </ion-card-content>
        </ion-card>
      </template>

      <template v-else-if="selectedDataset === 'sunrise'">
        <ion-item>
          <ion-label>選擇縣市</ion-label>
          <ion-select v-model="selectedSunriseCounty" interface="popover" placeholder="請選擇縣市">
            <ion-select-option v-for="county in sunriseCounties" :key="county" :value="county">{{ county }}</ion-select-option>
          </ion-select>
        </ion-item>

        <ion-card v-for="item in sunriseItems" :key="item.id" class="weather-card sunrise-card">
          <ion-card-header>
            <ion-card-title>{{ item.countyName }}</ion-card-title>
            <ion-card-subtitle>{{ item.date }}</ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <div class="sunrise-grid">
              <div>
                <span>日出</span>
                <strong>{{ item.sunRiseTime || '-' }}</strong>
              </div>
              <div>
                <span>日落</span>
                <strong>{{ item.sunSetTime || '-' }}</strong>
              </div>
              <div>
                <span>曙光</span>
                <strong>{{ item.beginCivilTwilightTime || '-' }}</strong>
              </div>
              <div>
                <span>暮光</span>
                <strong>{{ item.endCivilTwilightTime || '-' }}</strong>
              </div>
            </div>
            <p class="warning-line">太陽過中天：{{ item.sunTransitTime || '-' }} · 仰角 {{ item.sunTransitAlt || '-' }}</p>
          </ion-card-content>
        </ion-card>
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
import {
  api,
  type ForecastResponse,
  type UvResponse,
  type WeatherForecastItem,
  type WeatherWarningItem,
  type RainResponse,
  type EarthquakeResponse,
  type ObservationResponse,
  type SunriseResponse,
} from '@/services/api'
import { useWeatherFavoritesStore } from '@/stores/notes'

type DatasetKey = 'forecast' | 'warning' | 'uv' | 'rain' | 'earthquake' | 'observation' | 'sunrise'

const datasetOptions = [
  { label: '紫外線指數', value: 'uv' },
  { label: '雨量觀測', value: 'rain' },
  { label: '地震報告', value: 'earthquake' },
  { label: '觀測站即時資料', value: 'observation' },
  { label: '日出日沒資料', value: 'sunrise' },
] as const

const pageTitle = computed(() => {
  switch (selectedDataset.value) {
    case 'warning':
      return '天氣警特報'
    case 'uv':
      return '紫外線指數'
    case 'rain':
      return '雨量觀測'
    case 'earthquake':
      return '地震報告'
    case 'observation':
      return '觀測站即時資料'
    case 'sunrise':
      return '日出日沒資料'
    default:
      return '資訊'
  }
})

const selectedDataset = ref<DatasetKey>('uv')
const selectedCity = ref<string | null>(null)
const loading = ref(false)
const forecastData = ref<ForecastResponse | null>(null)
const warningData = ref<{ title: string; updatedAt: string; items: WeatherWarningItem[] } | null>(null)
const uvData = ref<UvResponse | null>(null)
const rainData = ref<RainResponse | null>(null)
const earthquakeData = ref<EarthquakeResponse | null>(null)
const observationData = ref<ObservationResponse | null>(null)
const sunriseData = ref<SunriseResponse | null>(null)
const favorites = useWeatherFavoritesStore()
const selectedObservationCounty = ref<string | null>(null)
const selectedSunriseCounty = ref<string | null>(null)

const forecastItems = computed(() => {
  if (!selectedCity.value) return []
  return forecastData.value?.items.filter((item) => item.city === selectedCity.value) ?? []
})

const cities = computed(() => Array.from(new Set(forecastData.value?.items.map((item) => item.city).filter(Boolean) ?? [])).sort())
const warningItems = computed(() => warningData.value?.items ?? [])
const uvItems = computed(() => uvData.value?.items ?? [])
const rainItems = computed(() => rainData.value?.items ?? [])
const earthquakeItems = computed(() => earthquakeData.value?.items ?? [])
const observationCounties = computed(() => Array.from(new Set(observationData.value?.items.map((item) => item.countyName).filter(Boolean) ?? [])).sort())
const sunriseCounties = computed(() => Array.from(new Set(sunriseData.value?.items.map((item) => item.countyName).filter(Boolean) ?? [])).sort())
const observationItems = computed(() => {
  const items = observationData.value?.items ?? []
  if (!selectedObservationCounty.value) return items.slice(0, 12)
  return items.filter((item) => item.countyName === selectedObservationCounty.value).slice(0, 12)
})
const sunriseItems = computed(() => {
  const items = sunriseData.value?.items ?? []
  if (!selectedSunriseCounty.value) return items.slice(0, 8)
  return items.filter((item) => item.countyName === selectedSunriseCounty.value).slice(0, 8)
})

const sectionTitle = computed(() => {
  if (selectedDataset.value === 'warning') return warningData.value?.title ?? '天氣警特報'
  if (selectedDataset.value === 'uv') return uvData.value?.title ?? '紫外線指數'
  if (selectedDataset.value === 'rain') return rainData.value?.title ?? '雨量觀測'
  if (selectedDataset.value === 'earthquake') return earthquakeData.value?.title ?? '地震報告'
  if (selectedDataset.value === 'observation') return observationData.value?.title ?? '觀測站即時資料'
  if (selectedDataset.value === 'sunrise') return sunriseData.value?.title ?? '日出日沒資料'
  return forecastData.value?.title ?? '中央氣象署資料'
})

const updatedAt = computed(() => {
  if (selectedDataset.value === 'warning') return warningData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'uv') return uvData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'rain') return rainData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'earthquake') return earthquakeData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'observation') return observationData.value?.updatedAt ?? ''
  if (selectedDataset.value === 'sunrise') return sunriseData.value?.updatedAt ?? ''
  return forecastData.value?.updatedAt ?? ''
})

const updatedAtText = computed(() => (updatedAt.value ? new Date(updatedAt.value).toLocaleString('zh-TW') : '-'))
const uvDate = computed(() => uvData.value?.date ?? '')

async function load() {
  loading.value = true
  try {
    if (selectedDataset.value === 'uv') {
      uvData.value = await api.getUvIndex()
      forecastData.value = null
      warningData.value = null
      rainData.value = null
      earthquakeData.value = null
      observationData.value = null
      sunriseData.value = null
      selectedCity.value = null
      return
    }

    if (selectedDataset.value === 'rain') {
      rainData.value = await api.getRainObservation()
      forecastData.value = null
      warningData.value = null
      uvData.value = null
      earthquakeData.value = null
      observationData.value = null
      sunriseData.value = null
      selectedCity.value = null
      return
    }

    if (selectedDataset.value === 'earthquake') {
      earthquakeData.value = await api.getEarthquakes()
      forecastData.value = null
      warningData.value = null
      selectedCity.value = null
      uvData.value = null
      rainData.value = null
      observationData.value = null
      sunriseData.value = null
      return
    }

    if (selectedDataset.value === 'observation') {
      observationData.value = await api.getObservationStations()
      selectedObservationCounty.value = selectedObservationCounty.value && observationCounties.value.includes(selectedObservationCounty.value)
        ? selectedObservationCounty.value
        : null
      if (!selectedObservationCounty.value) {
        selectedObservationCounty.value = observationCounties.value[0] ?? null
      }
      forecastData.value = null
      warningData.value = null
      selectedCity.value = null
      uvData.value = null
      rainData.value = null
      earthquakeData.value = null
      sunriseData.value = null
      return
    }

    if (selectedDataset.value === 'sunrise') {
      sunriseData.value = await api.getSunriseSunset()
      selectedSunriseCounty.value = selectedSunriseCounty.value && sunriseCounties.value.includes(selectedSunriseCounty.value)
        ? selectedSunriseCounty.value
        : null
      if (!selectedSunriseCounty.value) {
        selectedSunriseCounty.value = sunriseCounties.value[0] ?? null
      }
      forecastData.value = null
      warningData.value = null
      selectedCity.value = null
      uvData.value = null
      rainData.value = null
      earthquakeData.value = null
      observationData.value = null
      return
    }
  } finally {
    loading.value = false
  }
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
/* reuse styles from OpenDataPage */
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.weather-card {
  margin-bottom: 16px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
  background: linear-gradient(180deg, rgba(19, 31, 54, 0.95), rgba(13, 20, 34, 0.96));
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

.metrics-grid,
.sunrise-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 8px 0 12px;
}

.metric-pill {
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  display: grid;
  gap: 4px;
}

.metric-pill.accent {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.28), rgba(14, 165, 233, 0.16));
}

.metric-pill span,
.sunrise-grid span,
.rain-label,
.observation-meta {
  color: var(--ion-color-medium);
  font-size: 13px;
}

.observation-card ion-card-subtitle,
.sunrise-card ion-card-subtitle {
  opacity: 0.85;
}

.observation-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.rain-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.rain-grid > div {
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  display: grid;
  gap: 4px;
}

.rain-grid strong,
.metric-pill strong,
.sunrise-grid strong {
  font-size: 18px;
}

.sunrise-grid > div {
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  display: grid;
  gap: 4px;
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
