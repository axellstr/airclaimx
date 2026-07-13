import type { Mission } from '@/types/mission'

export interface InspectionChartPoint {
  date: string
  submitted: number
  completed: number
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function formatChartDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('en-GB', {
    month: 'short',
    day: 'numeric',
  })
}

export function toInspectionChartData(
  missions: Mission[],
  dayCount: number,
  referenceDate: Date = new Date(),
): InspectionChartPoint[] {
  const end = new Date(referenceDate)
  end.setHours(0, 0, 0, 0)
  const start = addDays(end, -(dayCount - 1))

  const points: InspectionChartPoint[] = []
  for (let cursor = new Date(start); cursor <= end; cursor = addDays(cursor, 1)) {
    const date = toLocalDateKey(cursor)
    points.push({ date, submitted: 0, completed: 0 })
  }

  const pointByDate = new Map(points.map((point) => [point.date, point]))

  for (const mission of missions) {
    const submittedKey = toLocalDateKey(new Date(mission.createdAt))
    const submittedPoint = pointByDate.get(submittedKey)
    if (submittedPoint) {
      submittedPoint.submitted += 1
    }

    const completedAt =
      mission.completedAt ??
      (mission.status === 'done' ? mission.createdAt : undefined)

    if (completedAt) {
      const completedKey = toLocalDateKey(new Date(completedAt))
      const completedPoint = pointByDate.get(completedKey)
      if (completedPoint) {
        completedPoint.completed += 1
      }
    }
  }

  return points
}
