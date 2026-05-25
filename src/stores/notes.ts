import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface WeatherFavoriteItem {
  id: string
  city: string
  district: string
  note: string
  createdAt: string
  updatedAt: string
}

type FavoriteInput = Partial<Pick<WeatherFavoriteItem, 'city' | 'district' | 'note'>>
const storageKey = 'weather-favorites'

function readFavorites(): WeatherFavoriteItem[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(storageKey)
    return raw ? (JSON.parse(raw) as WeatherFavoriteItem[]) : []
  } catch {
    return []
  }
}

function writeFavorites(items: WeatherFavoriteItem[]) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(storageKey, JSON.stringify(items))
}

function createFavoriteItem(payload: FavoriteInput, current?: WeatherFavoriteItem): WeatherFavoriteItem {
  const now = new Date().toISOString()
  const randomId = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

  return {
    id: current?.id ?? randomId,
    city: String(payload.city ?? current?.city ?? '').trim(),
    district: String(payload.district ?? current?.district ?? '').trim(),
    note: String(payload.note ?? current?.note ?? '').trim(),
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  }
}

export const useWeatherFavoritesStore = defineStore('weatherFavorites', () => {
  const items = ref<WeatherFavoriteItem[]>([])
  const loading = ref(false)

  async function load() {
    loading.value = true
    try {
      items.value = readFavorites()
    } finally {
      loading.value = false
    }
  }

  async function create(payload: FavoriteInput) {
    const created = createFavoriteItem(payload)
    items.value.unshift(created)
    writeFavorites(items.value)
    return created
  }

  async function update(id: string, payload: FavoriteInput) {
    const idx = items.value.findIndex((item) => item.id === id)
    if (idx === -1) {
      return null
    }

    const updated = createFavoriteItem(payload, items.value[idx])
    items.value[idx] = updated
    writeFavorites(items.value)
    return updated
  }

  async function remove(id: string) {
    items.value = items.value.filter((item) => item.id !== id)
    writeFavorites(items.value)
  }

  return { items, loading, load, create, update, remove }
})

export const useNotesStore = useWeatherFavoritesStore