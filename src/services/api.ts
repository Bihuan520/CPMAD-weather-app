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

export type RainItem = {
  id: string
  stationId: string
  stationName: string
  countyName: string
  townName: string
  obsTime: string
  precipitationNow: string
  precipitation1hr: string
  precipitation24hr: string
}

type CwaRainPayload = {
  records?: {
    Station?: Array<{
      StationName?: string
      StationId?: string
      ObsTime?: {
        DateTime?: string
      }
      GeoInfo?: {
        CountyName?: string
        TownName?: string
      }
      RainfallElement?: {
        Now?: { Precipitation?: string }
        Past1hr?: { Precipitation?: string }
        Past24hr?: { Precipitation?: string }
      }
    }>
  }
}

export type RainResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: RainItem[]
}

export type EarthquakeItem = {
  id: string
  earthquakeNo: number
  originTime: string
  location: string
  magnitude: string
  focalDepth: string
  reportContent: string
  areaDesc: string
  countyName: string
}

type CwaEarthquakePayload = {
  records?: {
    datasetDescription?: string
    Earthquake?: Array<{
      EarthquakeNo?: number
      ReportContent?: string
      EarthquakeInfo?: {
        OriginTime?: string
        FocalDepth?: number
        Epicenter?: {
          Location?: string
        }
        EarthquakeMagnitude?: {
          MagnitudeValue?: number
        }
      }
      Intensity?: {
        ShakingArea?: Array<{
          AreaDesc?: string
          CountyName?: string
        }>
      }
    }>
  }
}

export type EarthquakeResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: EarthquakeItem[]
}

export type ObservationItem = {
  id: string
  stationId: string
  stationName: string
  countyName: string
  townName: string
  obsTime: string
  weather: string
  precipitation: string
  windDirection: string
  windSpeed: string
  airTemperature: string
  relativeHumidity: string
  airPressure: string
  uvIndex: string
}

type CwaObservationPayload = {
  records?: {
    Station?: Array<{
      StationName?: string
      StationId?: string
      ObsTime?: {
        DateTime?: string
      }
      GeoInfo?: {
        CountyName?: string
        TownName?: string
      }
      WeatherElement?: {
        Weather?: string
        Now?: { Precipitation?: string }
        WindDirection?: string
        WindSpeed?: string
        AirTemperature?: string
        RelativeHumidity?: string
        AirPressure?: string
        UVIndex?: string
      }
    }>
  }
}

export type ObservationResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: ObservationItem[]
}

export type SunriseItem = {
  id: string
  countyName: string
  date: string
  beginCivilTwilightTime: string
  sunRiseTime: string
  sunRiseAZ: string
  sunTransitTime: string
  sunTransitAlt: string
  sunSetTime: string
  sunSetAZ: string
  endCivilTwilightTime: string
}

type CwaSunrisePayload = {
  records?: {
    dataid?: string
    note?: string
    locations?: {
      location?: Array<{
        CountyName?: string
        time?: Array<{
          Date?: string
          BeginCivilTwilightTime?: string
          SunRiseTime?: string
          SunRiseAZ?: string
          SunTransitTime?: string
          SunTransitAlt?: string
          SunSetTime?: string
          SunSetAZ?: string
          EndCivilTwilightTime?: string
        }>
      }>
    }
  }
}

export type SunriseResponse = {
  title: string
  updatedAt: string
  source: 'cwa'
  items: SunriseItem[]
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

function normalizeRain(payload: CwaRainPayload): RainResponse {
  const stations = payload?.records?.Station ?? []

  return {
    title: '雨量觀測',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: stations.map((station) => ({
      id: String(station?.StationId ?? station?.StationName ?? ''),
      stationId: String(station?.StationId ?? ''),
      stationName: String(station?.StationName ?? ''),
      countyName: String(station?.GeoInfo?.CountyName ?? ''),
      townName: String(station?.GeoInfo?.TownName ?? ''),
      obsTime: String(station?.ObsTime?.DateTime ?? ''),
      precipitationNow: String(station?.RainfallElement?.Now?.Precipitation ?? ''),
      precipitation1hr: String(station?.RainfallElement?.Past1hr?.Precipitation ?? ''),
      precipitation24hr: String(station?.RainfallElement?.Past24hr?.Precipitation ?? ''),
    })),
  }
}

function normalizeEarthquakes(payload: CwaEarthquakePayload): EarthquakeResponse {
  const earthquakes = payload?.records?.Earthquake ?? []

  return {
    title: payload?.records?.datasetDescription ?? '地震報告',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: earthquakes.map((quake, index) => ({
      id: String(quake?.EarthquakeNo ?? index),
      earthquakeNo: Number(quake?.EarthquakeNo ?? 0),
      originTime: String(quake?.EarthquakeInfo?.OriginTime ?? ''),
      location: String(quake?.EarthquakeInfo?.Epicenter?.Location ?? ''),
      magnitude: String(quake?.EarthquakeInfo?.EarthquakeMagnitude?.MagnitudeValue ?? ''),
      focalDepth: String(quake?.EarthquakeInfo?.FocalDepth ?? ''),
      reportContent: String(quake?.ReportContent ?? ''),
      areaDesc: String(quake?.Intensity?.ShakingArea?.[0]?.AreaDesc ?? ''),
      countyName: String(quake?.Intensity?.ShakingArea?.[0]?.CountyName ?? ''),
    })),
  }
}

function normalizeObservation(payload: CwaObservationPayload): ObservationResponse {
  const stations = payload?.records?.Station ?? []

  return {
    title: '觀測站即時資料',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: stations.map((station) => ({
      id: String(station?.StationId ?? station?.StationName ?? ''),
      stationId: String(station?.StationId ?? ''),
      stationName: String(station?.StationName ?? ''),
      countyName: String(station?.GeoInfo?.CountyName ?? ''),
      townName: String(station?.GeoInfo?.TownName ?? ''),
      obsTime: String(station?.ObsTime?.DateTime ?? ''),
      weather: String(station?.WeatherElement?.Weather ?? ''),
      precipitation: String(station?.WeatherElement?.Now?.Precipitation ?? ''),
      windDirection: String(station?.WeatherElement?.WindDirection ?? ''),
      windSpeed: String(station?.WeatherElement?.WindSpeed ?? ''),
      airTemperature: String(station?.WeatherElement?.AirTemperature ?? ''),
      relativeHumidity: String(station?.WeatherElement?.RelativeHumidity ?? ''),
      airPressure: String(station?.WeatherElement?.AirPressure ?? ''),
      uvIndex: String(station?.WeatherElement?.UVIndex ?? ''),
    })),
  }
}

function normalizeSunrise(payload: CwaSunrisePayload): SunriseResponse {
  const locations = payload?.records?.locations?.location ?? []

  return {
    title: '日出日沒資料',
    updatedAt: new Date().toISOString(),
    source: 'cwa',
    items: locations.flatMap((location) => {
      const countyName = String(location?.CountyName ?? '')
      return (location?.time ?? []).map((time) => ({
        id: `${countyName}-${String(time?.Date ?? '')}`,
        countyName,
        date: String(time?.Date ?? ''),
        beginCivilTwilightTime: String(time?.BeginCivilTwilightTime ?? ''),
        sunRiseTime: String(time?.SunRiseTime ?? ''),
        sunRiseAZ: String(time?.SunRiseAZ ?? ''),
        sunTransitTime: String(time?.SunTransitTime ?? ''),
        sunTransitAlt: String(time?.SunTransitAlt ?? ''),
        sunSetTime: String(time?.SunSetTime ?? ''),
        sunSetAZ: String(time?.SunSetAZ ?? ''),
        endCivilTwilightTime: String(time?.EndCivilTwilightTime ?? ''),
      }))
    }),
  }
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
  getRainObservation: async (): Promise<RainResponse> => normalizeRain(await fetchCwaDataset('O-A0002-001')),
  getEarthquakes: async (): Promise<EarthquakeResponse> => normalizeEarthquakes(await fetchCwaDataset('E-A0015-001')),
  getObservationStations: async (): Promise<ObservationResponse> => normalizeObservation(await fetchCwaDataset('O-A0001-001')),
  getSunriseSunset: async (): Promise<SunriseResponse> => normalizeSunrise(await fetchCwaDataset('A-B0062-001')),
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
