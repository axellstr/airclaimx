import { GEOCODING_COUNTRY, GEOCODING_PROXIMITY } from '@/lib/map'

export interface AddressLocation {
  address: string
  lat: number
  lng: number
}

interface MapboxFeature {
  id: string
  place_name: string
  center: [number, number]
}

interface MapboxGeocodingResponse {
  features: MapboxFeature[]
}

function getMapboxToken(): string | undefined {
  return process.env.NEXT_PUBLIC_MAPBOX_TOKEN || undefined
}

export function isGeocodingAvailable(): boolean {
  return Boolean(getMapboxToken())
}

export async function searchAddresses(query: string): Promise<AddressLocation[]> {
  const token = getMapboxToken()
  if (!token || query.trim().length < 3) return []

  const url = new URL(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query.trim())}.json`,
  )
  url.searchParams.set('access_token', token)
  url.searchParams.set('autocomplete', 'true')
  url.searchParams.set('types', 'address,poi,place')
  url.searchParams.set('limit', '6')
  url.searchParams.set('language', 'en')
  url.searchParams.set('country', GEOCODING_COUNTRY)
  url.searchParams.set(
    'proximity',
    `${GEOCODING_PROXIMITY.longitude},${GEOCODING_PROXIMITY.latitude}`,
  )

  const response = await fetch(url.toString())
  if (!response.ok) return []

  const data = (await response.json()) as MapboxGeocodingResponse
  return data.features.map((feature) => ({
    address: feature.place_name,
    lng: feature.center[0],
    lat: feature.center[1],
  }))
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<string | null> {
  const token = getMapboxToken()
  if (!token) return null

  const url = new URL(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json`,
  )
  url.searchParams.set('access_token', token)
  url.searchParams.set('types', 'address')
  url.searchParams.set('limit', '1')

  const response = await fetch(url.toString())
  if (!response.ok) return null

  const data = (await response.json()) as MapboxGeocodingResponse
  return data.features[0]?.place_name ?? null
}
