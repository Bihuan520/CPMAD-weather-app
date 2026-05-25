const cwaAuthorization = import.meta.env.VITE_CWA_AUTHORIZATION ?? 'CWA-0C0483C8-ADF7-4513-B83A-3085A67A5241'
const cwaBaseUrl = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore'

export type WeatherForecastPeriod = {
  startTime: string
  endTime: string
  description: string
  pop: string
  minTemp: string
  maxTemp: string
  comfort: string
}

export type WeatherForecastItem = {
  id: string
  city: string
  station: string
  district: string
  currentWeather: WeatherForecastPeriod
  periods: WeatherForecastPeriod[]
}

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

export type WeatherWarningItem = {
  id: string
  title: string
  issueTime: string
  validStartTime: string
  validEndTime: string
  phenomena: string
  significance: string
  contentText: string
  affectedAreas: string[]
}

type CwaWarningPayload = {
  records?: {
    record?: Array<{
      datasetInfo?: {
        datasetDescription?: string
        issueTime?: string
        validTime?: {
          startTime?: string
          endTime?: string
        }
      }
      contents?: {
        content?: {
          contentText?: string
        }
      }
      hazardConditions?: {
        hazards?: {
          hazard?: Array<{
            info?: {
              language?: string
              phenomena?: string
              significance?: string
              affectedAreas?: {
                location?: Array<{
                  locationName?: string
                }>
              }
            }
          }>
        }
      }
    }>
  }
}

export type UvItem = {
  id: string
  stationId: string
  stationName: string
  countyName: string
  location: string
  uvIndex: number
  level: string
}

type CwaUvPayload = {
  records?: {
    weatherElement?: {
      elementName?: string
      Date?: string
      location?: Array<{
        StationID?: string
        UVIndex?: number
      }>
    }
  }
}

type CwaStationPayload = {
  records?: {
    data?: {
      stationStatus?: {
        station?: Array<{
          StationID?: string
          StationName?: string
          CountyName?: string
          Location?: string
        }>
      }
    }
  }
}

export type CwaSummary = {
  title: string
  updatedAt: string
  source: 'cwa'
  cityCount: number
  hottestCity: WeatherForecastItem | null
}

export type ForecastResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: WeatherForecastItem[]
}

export type WarningResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: WeatherWarningItem[]
}

export type UvResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  date: string
  items: UvItem[]
}

function extractParameter(timeEntry: any) {
  return String(timeEntry?.parameter?.parameterName ?? timeEntry?.parameter?.parameterValue ?? '').trim()
}

function getWeatherElement(location: any, elementName: string) {
  return location?.weatherElement?.find((element: any) => element.elementName === elementName)
}

function buildPeriods(location: any): WeatherForecastPeriod[] {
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

function normalizeWarnings(payload: CwaWarningPayload): WarningResponse {
  const records = payload?.records?.record ?? []

  return {
    title: '天氣警特報',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: records.map((record, index) => {
      const hazard = record?.hazardConditions?.hazards?.hazard?.[0]?.info
      const info = record?.datasetInfo
      const locationList = hazard?.affectedAreas?.location ?? []

      return {
        id: `${info?.issueTime ?? 'warning'}-${index}`,
        title: info?.datasetDescription ?? hazard?.phenomena ?? '天氣警特報',
        issueTime: info?.issueTime ?? '',
        validStartTime: info?.validTime?.startTime ?? '',
        validEndTime: info?.validTime?.endTime ?? '',
        phenomena: hazard?.phenomena ?? '',
        significance: hazard?.significance ?? '',
        contentText: record?.contents?.content?.contentText ?? '',
        affectedAreas: locationList.map((location) => location?.locationName ?? '').filter(Boolean),
      }
    }),
  }
}

function getUvLevel(uvIndex: number) {
  if (uvIndex >= 11) return '危險'
  if (uvIndex >= 8) return '非常高'
  if (uvIndex >= 6) return '高'
  if (uvIndex >= 3) return '中等'
  return '低'
}

function normalizeUv(payload: CwaUvPayload): UvResponse {
  const element = payload?.records?.weatherElement
  const date = element?.Date ?? ''
  const locations = element?.location ?? []

  return {
    title: element?.elementName ?? '紫外線指數',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    date,
    items: locations.map((location) => {
      const uvIndex = Number(location?.UVIndex ?? 0)
      return {
        id: String(location?.StationID ?? ''),
        stationId: String(location?.StationID ?? ''),
        stationName: '',
        countyName: '',
        location: '',
        uvIndex,
        level: getUvLevel(uvIndex),
      }
    }),
  }
}

function buildStationMap(payloads: CwaStationPayload[]) {
  const stations = new Map<string, { stationName: string; countyName: string; location: string }>()

  for (const payload of payloads) {
    const list = payload?.records?.data?.stationStatus?.station ?? []
    for (const station of list) {
      const stationId = String(station?.StationID ?? '').trim()
      if (!stationId || stations.has(stationId)) continue
      stations.set(stationId, {
        stationName: String(station?.StationName ?? '').trim(),
        countyName: String(station?.CountyName ?? '').trim(),
        location: String(station?.Location ?? '').trim(),
      })
    }
  }

  return stations
}

async function fetchCwaDataset(datasetId: string) {
  if (import.meta.env.DEV) {
    const res = await fetch(`/cwa-api/${datasetId}?format=JSON`)
    if (!res.ok) throw new Error(`CWA proxy request failed: ${res.status}`)
    return res.json()
  }

  const requestUrl = new URL(`${cwaBaseUrl}/${datasetId}`)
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

  return response.json()
}

export const api = {
  getForecast: async (): Promise<ForecastResponse> => normalizeForecast(await fetchCwaDataset('F-C0032-001')),
  getWeatherWarnings: async (): Promise<WarningResponse> => normalizeWarnings(await fetchCwaDataset('W-C0033-002')),
  getUvIndex: async (): Promise<UvResponse> => {
    const [uvPayload, station1, station2] = await Promise.all([
      fetchCwaDataset('O-A0005-001') as Promise<CwaUvPayload>,
      fetchCwaDataset('C-B0074-001') as Promise<CwaStationPayload>,
      fetchCwaDataset('C-B0074-002') as Promise<CwaStationPayload>,
    ])

    const response = normalizeUv(uvPayload)
    const stationMap = buildStationMap([station1, station2])

    return {
      ...response,
      items: response.items.map((item) => {
        const station = stationMap.get(item.stationId)
        return station
          ? {
              ...item,
              stationName: station.stationName || item.stationId,
              countyName: station.countyName,
              location: station.location,
            }
          : {
              ...item,
              stationName: item.stationId,
              countyName: '',
              location: '',
            }
      }),
    }
  },
  getWeatherSummary: async (): Promise<CwaSummary> => {
    const forecast = await normalizeForecast(await fetchCwaDataset('F-C0032-001'))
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
