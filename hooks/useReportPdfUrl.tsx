'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { pdf } from '@react-pdf/renderer'

import { InspectionReportDocument } from '@/components/reports/InspectionReportDocument'
import {
  buildReportData,
  buildReportDataHash,
} from '@/lib/report-pdf'
import { subscribe } from '@/lib/mock-store'

export function useReportPdfUrl(missionId: string) {
  // useSyncExternalStore requires a stable snapshot reference when data is
  // unchanged — buildReportData() returns a new object each call, so we
  // subscribe to a primitive hash instead and derive the data in useMemo.
  const dataHash = useSyncExternalStore(
    subscribe,
    () => {
      const data = buildReportData(missionId)
      return data ? buildReportDataHash(data) : null
    },
    () => null,
  )

  const reportData = useMemo(() => {
    if (!dataHash) return null
    return buildReportData(missionId)
  }, [missionId, dataHash])

  const [url, setUrl] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const urlRef = useRef<string | null>(null)
  const abortRef = useRef(false)

  useEffect(() => {
    abortRef.current = false

    if (!dataHash || !reportData) {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
      setUrl(null)
      setIsGenerating(false)
      setError(null)
      return
    }

    setIsGenerating(true)
    setError(null)

    void pdf(<InspectionReportDocument data={reportData} />)
      .toBlob()
      .then((blob) => {
        if (abortRef.current) return

        if (urlRef.current) {
          URL.revokeObjectURL(urlRef.current)
        }

        const nextUrl = URL.createObjectURL(blob)
        urlRef.current = nextUrl
        setUrl(nextUrl)
        setIsGenerating(false)
      })
      .catch((cause: unknown) => {
        if (abortRef.current) return
        setError(cause instanceof Error ? cause.message : 'Failed to generate PDF')
        setIsGenerating(false)
      })

    return () => {
      abortRef.current = true
    }
  }, [dataHash, reportData])

  useEffect(() => {
    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
    }
  }, [])

  return { url, isGenerating, error, reportData }
}
