'use client'

import * as React from 'react'
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts'

import { useIsMobile } from '@/hooks/use-mobile'
import { BRAND_COLORS, STATUS_HEX } from '@/lib/colors'
import { useMissions } from '@/hooks/useMissions'
import { toInspectionChartData, formatChartDateLabel } from '@/lib/inspection-chart-data'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'

const chartConfig = {
  inspections: {
    label: 'Inspections',
  },
  submitted: {
    label: 'Submitted',
    color: BRAND_COLORS.brand,
  },
  completed: {
    label: 'Completed',
    color: STATUS_HEX.done,
  },
} satisfies ChartConfig

const RANGE_DAYS: Record<string, number> = {
  '90d': 90,
  '30d': 30,
  '7d': 7,
}

export function ChartAreaInteractive() {
  const isMobile = useIsMobile()
  const { missions } = useMissions()
  const [timeRange, setTimeRange] = React.useState('30d')

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange('7d')
    }
  }, [isMobile])

  const dayCount = RANGE_DAYS[timeRange] ?? 30
  const chartData = React.useMemo(
    () => toInspectionChartData(missions, dayCount),
    [missions, dayCount],
  )
  const hasActivity = chartData.some(
    (point) => point.submitted > 0 || point.completed > 0,
  )

  return (
    <Card className="@container/card flex h-full flex-col">
      <CardHeader className="relative">
        <CardTitle>Inspection Activity</CardTitle>
        <CardDescription>
          <span className="@[540px]/card:block hidden">
            Submitted vs completed over time
          </span>
          <span className="@[540px]/card:hidden">Activity trend</span>
        </CardDescription>
        <div className="absolute right-4 top-4">
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={(value) => value && setTimeRange(value)}
            variant="outline"
            className="@[767px]/card:flex hidden"
          >
            <ToggleGroupItem value="90d" className="h-8 px-2.5">
              Last 3 months
            </ToggleGroupItem>
            <ToggleGroupItem value="30d" className="h-8 px-2.5">
              Last 30 days
            </ToggleGroupItem>
            <ToggleGroupItem value="7d" className="h-8 px-2.5">
              Last 7 days
            </ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="@[767px]/card:hidden flex w-40"
              aria-label="Select time range"
            >
              <SelectValue placeholder="Last 30 days" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Last 7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col px-2 pt-4 sm:px-6 sm:pt-6">
        {!hasActivity && missions.length === 0 && (
          <p className="mb-4 text-center text-sm text-content-muted">
            Activity will appear here once you submit inspection requests.
          </p>
        )}
        {!hasActivity && missions.length > 0 && (
          <p className="mb-4 text-center text-sm text-content-muted">
            No activity in this time range. Try a longer period or reset demo data.
          </p>
        )}
        <ChartContainer
          config={chartConfig}
          className="aspect-auto min-h-[200px] w-full flex-1"
        >
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="fillSubmitted" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-submitted)"
                  stopOpacity={1.0}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-submitted)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-completed)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-completed)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => formatChartDateLabel(String(value))}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatChartDateLabel(String(value))}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="completed"
              type="natural"
              fill="url(#fillCompleted)"
              stroke="var(--color-completed)"
              stackId="a"
            />
            <Area
              dataKey="submitted"
              type="natural"
              fill="url(#fillSubmitted)"
              stroke="var(--color-submitted)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
