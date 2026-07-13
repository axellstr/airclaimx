'use client'

import { Loader2, MapPin } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  isGeocodingAvailable,
  searchAddresses,
  type AddressLocation,
} from '@/lib/geocoding'
import { cn } from '@/lib/utils'

export interface AddressPickerValue {
  address: string
  lat: number
  lng: number
}

interface AddressPickerProps {
  id?: string
  value: AddressPickerValue
  onChange: (value: AddressPickerValue) => void
  error?: string
}

export function AddressPicker({ id, value, onChange, error }: AddressPickerProps) {
  const listboxId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const geocodingEnabled = isGeocodingAvailable()

  const [query, setQuery] = useState(value.address)
  const [suggestions, setSuggestions] = useState<AddressLocation[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  useEffect(() => {
    setQuery(value.address)
  }, [value.address])

  useEffect(() => {
    if (!geocodingEnabled || query.trim().length < 3) {
      setSuggestions([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timer = window.setTimeout(async () => {
      const results = await searchAddresses(query)
      setSuggestions(results)
      setIsSearching(false)
      setActiveIndex(results.length > 0 ? 0 : -1)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [geocodingEnabled, query])

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  const selectSuggestion = useCallback(
    (location: AddressLocation) => {
      setQuery(location.address)
      onChange(location)
      setSuggestions([])
      setIsOpen(false)
      setActiveIndex(-1)
    },
    [onChange],
  )

  const handleInputChange = (nextQuery: string) => {
    setQuery(nextQuery)
    onChange({ address: nextQuery, lat: 0, lng: 0 })
    setIsOpen(true)
  }

  if (!geocodingEnabled) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id}>Address</Label>
        <Input
          id={id}
          placeholder="28 Makarios Avenue, Nicosia"
          className="border-surface-border bg-surface-base text-content-primary"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={query}
          onChange={(event) => {
            const address = event.target.value
            setQuery(address)
            onChange({ address, lat: 0, lng: 0 })
          }}
        />
        <p className="text-xs text-content-muted">
          Add <code className="font-mono">NEXT_PUBLIC_MAPBOX_TOKEN</code> to enable
          address search and map preview.
        </p>
        {error && (
          <p id={`${id}-error`} role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="space-y-1.5">
      <Label htmlFor={id}>Address</Label>

      <div className="relative">
        <MapPin
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted"
          aria-hidden
        />
        <Input
          id={id}
          role="combobox"
          aria-expanded={isOpen && suggestions.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          placeholder="Search an address in Cyprus…"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="border-surface-border bg-surface-base pl-9 pr-9 text-content-primary"
          value={query}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true)
          }}
          onKeyDown={(event) => {
            if (!isOpen || suggestions.length === 0) return

            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActiveIndex((current) =>
                current < suggestions.length - 1 ? current + 1 : 0,
              )
            }

            if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActiveIndex((current) =>
                current > 0 ? current - 1 : suggestions.length - 1,
              )
            }

            if (event.key === 'Enter' && activeIndex >= 0) {
              event.preventDefault()
              selectSuggestion(suggestions[activeIndex])
            }

            if (event.key === 'Escape') {
              setIsOpen(false)
              setActiveIndex(-1)
            }
          }}
        />
        {isSearching && (
          <Loader2
            className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-content-muted"
            aria-hidden
          />
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          className="z-20 max-h-56 overflow-auto rounded-md border border-surface-border bg-surface-card py-1 shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={`${suggestion.address}-${index}`}
              id={`${listboxId}-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={cn(
                'cursor-pointer px-3 py-2 text-sm text-content-primary',
                index === activeIndex && 'bg-surface-elevated',
              )}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectSuggestion(suggestion)}
            >
              {suggestion.address}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
