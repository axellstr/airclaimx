/**
 * Shared map configuration. AirClaim X operates in Cyprus, so every map
 * defaults to the island and geocoding is biased to Cypriot addresses.
 */
export const MAP_STYLE_DARK = 'mapbox://styles/mapbox/dark-v11'

/** Dark atmosphere for the pitched 3D flight view. Stable identity so the map never re-applies it. */
export const FLIGHT_FOG = {
  color: '#0b1218',
  'high-color': '#0e2433',
  'horizon-blend': 0.08,
  'space-color': '#020608',
  'star-intensity': 0.15,
}

/** Island-wide overview centered between Nicosia and the coast. */
export const CYPRUS_VIEW = {
  longitude: 33.2,
  latitude: 35.05,
  zoom: 8.2,
} as const

/** ISO country code used to constrain geocoding results. */
export const GEOCODING_COUNTRY = 'cy'

/** Proximity bias for address search (Nicosia). */
export const GEOCODING_PROXIMITY = { longitude: 33.3823, latitude: 35.1856 } as const

/** Map animations (flyTo/fitBounds) should snap when the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
