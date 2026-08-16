import React, { createContext, useContext, useState } from 'react'
import { subDays, startOfDay, endOfDay } from 'date-fns'

export type DateRangePreset =
  | 'today' | 'yesterday' | '7d' | '30d' | '90d'
  | 'this_month' | 'last_month' | 'custom'

export interface DateRange { from: Date; to: Date }

interface FilterContextValue {
  preset: DateRangePreset
  dateRange: DateRange
  comparePrevious: boolean
  platform: string | null
  career: string | null
  setPreset: (preset: DateRangePreset) => void
  setDateRange: (range: DateRange) => void
  setComparePrevious: (v: boolean) => void
  setPlatform: (v: string | null) => void
  setCareer: (v: string | null) => void
}

const FilterContext = createContext<FilterContextValue | null>(null)

function presetToRange(preset: DateRangePreset): DateRange {
  const now = new Date()
  switch (preset) {
    case 'today':      return { from: startOfDay(now), to: endOfDay(now) }
    case 'yesterday':  { const y = subDays(now, 1); return { from: startOfDay(y), to: endOfDay(y) } }
    case '7d':         return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) }
    case '30d':        return { from: startOfDay(subDays(now, 29)), to: endOfDay(now) }
    case '90d':        return { from: startOfDay(subDays(now, 89)), to: endOfDay(now) }
    case 'this_month': { const s = new Date(now.getFullYear(), now.getMonth(), 1); return { from: startOfDay(s), to: endOfDay(now) } }
    case 'last_month': { const s = new Date(now.getFullYear(), now.getMonth() - 1, 1); const e = new Date(now.getFullYear(), now.getMonth(), 0); return { from: startOfDay(s), to: endOfDay(e) } }
    default:           return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) }
  }
}

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [preset, setPresetState] = useState<DateRangePreset>('30d')
  const [dateRange, setDateRangeState] = useState<DateRange>(presetToRange('30d'))
  const [comparePrevious, setComparePrevious] = useState(false)
  const [platform, setPlatform] = useState<string | null>(null)
  const [career, setCareer] = useState<string | null>(null)

  function setPreset(p: DateRangePreset) {
    setPresetState(p)
    if (p !== 'custom') setDateRangeState(presetToRange(p))
  }

  function setDateRange(range: DateRange) {
    setPresetState('custom')
    setDateRangeState(range)
  }

  return (
    <FilterContext.Provider value={{
      preset, dateRange, comparePrevious, platform, career,
      setPreset, setDateRange, setComparePrevious, setPlatform, setCareer,
    }}>
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('useFilters must be inside FilterProvider')
  return ctx
}
