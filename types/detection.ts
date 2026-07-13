export interface Detection {
  id: string
  mediaId: string
  label: string
  confidence: number
  severity: Severity
  boundingBox?: {
    x: number
    y: number
    w: number
    h: number
  }
  flaggedIncorrect: boolean
}

export type Severity = 'low' | 'medium' | 'high'
