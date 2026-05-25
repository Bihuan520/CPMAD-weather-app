const cwaAuthorization = import.meta.env.VITE_CWA_AUTHORIZATION ?? 'CWA-0C0483C8-ADF7-4513-B83A-3085A67A5241'
const cwaBaseUrl = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore'

type CwaForecastPayload = {
  records?: {
    datasetDescription?: string
    location?: Array<{
      locationName?: string
      weatherElement?: Array<{
        elementName?: string
        time?: Array<{
          startTime?: string
          endTime?: string
          parameter?: {
            parameterName?: string
            parameterValue?: string
          }
        }>
      }>
    }>
  }
}

type ForecastPeriod = {
  startTime: string
  endTime: string
  description: string
  pop: string
  minTemp: string
  maxTemp: string
  comfort: string
}

type ForecastItem = {
  id: string
  city: string
  station: string
  district: string
  currentWeather: ForecastPeriod
  periods: ForecastPeriod[]
}

type ForecastResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: ForecastItem[]
}

function extractParameter(timeEntry: any) {
  return String(timeEntry?.parameter?.parameterName ?? timeEntry?.parameter?.parameterValue ?? '').trim()
}

function getWeatherElement(location: any, elementName: string) {
  return location?.weatherElement?.find((element: any) => element.elementName === elementName)
}

function buildPeriods(location: any): ForecastPeriod[] {
  const wxTimes = getWeatherElement(location, 'Wx')?.time ?? []
  const popTimes = getWeatherElement(location, 'PoP')?.time ?? []
  const minTimes = getWeatherElement(location, 'MinT')?.time ?? []
  const maxTimes = getWeatherElement(location, 'MaxT')?.time ?? []
  const ciTimes = getWeatherElement(location, 'CI')?.time ?? []

  return wxTimes.slice(0, 3).map((timeEntry: any, index: number) => ({
    startTime: String(timeEntry?.startTime ?? '').trim(),
    endTime: String(timeEntry?.endTime ?? '').trim(),
    description: extractParameter(timeEntry),
    pop: extractParameter(popTimes[index]),
    minTemp: extractParameter(minTimes[index]),
    maxTemp: extractParameter(maxTimes[index]),
    comfort: extractParameter(ciTimes[index]),
  }))
}

function normalizeForecast(payload: CwaForecastPayload): ForecastResponse {
  const locations = payload?.records?.location ?? []

  return {
    title: payload?.records?.datasetDescription ?? '中央氣象署天氣預報',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: locations.map((location) => {
      const periods = buildPeriods(location)
      const currentWeather = periods[0] ?? {
        startTime: '',
        endTime: '',
        description: '',
        pop: '',
        minTemp: '',
        maxTemp: '',
        comfort: '',
      }

      return {
        id: String(location.locationName ?? ''),
        city: String(location.locationName ?? ''),
        station: String(location.locationName ?? ''),
        district: String(location.locationName ?? ''),
        currentWeather,
        periods,
      }
    }),
  }
}

async function fetchCwaForecast() {
  // In dev use local proxy to avoid CORS; in production call CWA directly.
  if (import.meta.env.DEV) {
    const res = await fetch('/cwa-forecast?format=JSON')
    if (!res.ok) throw new Error(`CWA proxy request failed: ${res.status}`)
    return res.json() as Promise<CwaForecastPayload>
  }

  const requestUrl = new URL(`${cwaBaseUrl}/F-C0032-001`)
  requestUrl.searchParams.set('format', 'JSON')
  requestUrl.searchParams.set('Authorization', cwaAuthorization)

  const response = await fetch(requestUrl.toString(), {
    headers: {
      Accept: 'application/json',
      Authorization: cwaAuthorization,
    },
  })

  if (!response.ok) {
    throw new Error(`CWA request failed: ${response.status}`)
  }

  return response.json() as Promise<CwaForecastPayload>
}

export const api = {
  getForecast: async () => normalizeForecast(await fetchCwaForecast()),
  getWeatherSummary: async () => {
    const forecast = await normalizeForecast(await fetchCwaForecast())
    const hottestCity = forecast.items
      .slice()
      .sort((left, right) => Number(right.currentWeather?.maxTemp ?? 0) - Number(left.currentWeather?.maxTemp ?? 0))[0] ?? null

    return {
      title: forecast.title,
      updatedAt: forecast.updatedAt,
      source: forecast.source,
      cityCount: forecast.items.length,
      hottestCity,
    }
  },
}