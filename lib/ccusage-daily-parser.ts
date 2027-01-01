// Parser for ccusage daily JSON output format (works with published version)
import { YearStats } from './parser'

export interface CcusageDailyJsonOutput {
  daily: Array<{
    date?: string
    period?: string
    inputTokens: number
    outputTokens: number
    cacheCreationTokens: number
    cacheReadTokens: number
    totalTokens: number
    totalCost: number
    modelsUsed: string[]
    models?: Record<string, { totalTokens?: number; tokens?: number } | number>
    modelBreakdowns?: Array<{
      modelName: string
      inputTokens: number
      outputTokens: number
      cacheCreationTokens: number
      cacheReadTokens: number
      cost: number
    }>
    project?: string
  }>
  totals: {
    inputTokens: number
    outputTokens: number
    cacheCreationTokens: number
    cacheReadTokens: number
    totalTokens: number
    totalCost: number
  }
}

type UnifiedRow = CcusageDailyJsonOutput['daily'][number] & {
  agent?: string
  metadata?: { agents?: string[] }
}

export function parseCcusageDailyJson(json: CcusageDailyJsonOutput): YearStats {
  console.log('[Ccusage Daily Parser] Parsing ccusage daily JSON output')

  const source = json as unknown as Record<string, unknown>
  const dailyInput = Array.isArray(source.daily)
    ? (source.daily as CcusageDailyJsonOutput['daily'])
    : Array.isArray(source.monthly)
      ? (source.monthly as CcusageDailyJsonOutput['daily'])
      : Array.isArray(source.data)
        ? (source.data as CcusageDailyJsonOutput['daily'])
        : []
  const suppliedTotals =
    source.totals && typeof source.totals === 'object'
      ? (source.totals as Partial<CcusageDailyJsonOutput['totals']>)
      : {}
  const safeNumber = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? value : 0
  const fallbackTotals = dailyInput.reduce(
    (totals, day) => ({
      inputTokens: totals.inputTokens + safeNumber(day.inputTokens),
      outputTokens: totals.outputTokens + safeNumber(day.outputTokens),
      cacheCreationTokens:
        totals.cacheCreationTokens + safeNumber(day.cacheCreationTokens),
      cacheReadTokens: totals.cacheReadTokens + safeNumber(day.cacheReadTokens),
      totalTokens: totals.totalTokens + safeNumber(day.totalTokens),
      totalCost: totals.totalCost + safeNumber(day.totalCost),
    }),
    {
      inputTokens: 0,
      outputTokens: 0,
      cacheCreationTokens: 0,
      cacheReadTokens: 0,
      totalTokens: 0,
      totalCost: 0,
    }
  )
  const totals = {
    ...fallbackTotals,
    ...Object.fromEntries(
      Object.entries(suppliedTotals).map(([key, value]) => [
        key,
        safeNumber(value),
      ])
    ),
  } as CcusageDailyJsonOutput['totals']

  if (dailyInput.length === 0) {
    throw new Error('No daily data found in ccusage output')
  }

  // Unified ccusage reports call the period field `period`; older Claude
  // exports use `date`.
  const dailyRows = dailyInput.map(day => ({
    ...day,
    date: day.date || day.period || '',
  }))

  const dailyData = dailyRows
    .filter(day => day.date)
    .map(day => ({
      date: day.date as string,
      tokens:
        safeNumber(day.totalTokens) ||
        safeNumber(day.inputTokens) +
          safeNumber(day.outputTokens) +
          safeNumber(day.cacheCreationTokens) +
          safeNumber(day.cacheReadTokens),
      cost: safeNumber(day.totalCost),
      models: new Map<string, number>(),
    }))

  // Calculate year from first date
  const year = new Date(dailyData[0]?.date || '').getFullYear()

  // Calculate streaks
  const sortedDates = dailyData.map(d => d.date).sort()
  let longestStreak = 0
  let currentStreak = 0

  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      currentStreak = 1
    } else {
      const prev = new Date(sortedDates[i - 1])
      const curr = new Date(sortedDates[i])
      const diffDays = Math.floor(
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
      )

      if (diffDays === 1) {
        currentStreak++
      } else {
        longestStreak = Math.max(longestStreak, currentStreak)
        currentStreak = 1
      }
    }
  }
  longestStreak = Math.max(longestStreak, currentStreak)

  // Check if current streak extends to today
  const lastDate = new Date(sortedDates[sortedDates.length - 1])
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  lastDate.setHours(0, 0, 0, 0)
  const daysSinceLastUse = Math.floor(
    (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  // If last use was today or yesterday, keep current streak, otherwise reset to 0
  const activeCurrentStreak = daysSinceLastUse <= 1 ? currentStreak : 0

  // Aggregate model usage from all days
  const modelMap = new Map<string, number>()
  const agentMap = new Map<
    string,
    { tokens: number; outputTokens: number; cost: number }
  >()
  const monthMap = new Map<string, { tokens: number; cost: number }>()
  for (const day of dailyRows.filter(row => row.date)) {
    const unifiedDay = day as UnifiedRow
    const agents = unifiedDay.metadata?.agents || [unifiedDay.agent || 'claude']
    const agent = agents[0] || 'claude'
    const agentStats = agentMap.get(agent) || {
      tokens: 0,
      outputTokens: 0,
      cost: 0,
    }
    agentStats.tokens += safeNumber(day.totalTokens)
    agentStats.outputTokens += safeNumber(day.outputTokens)
    agentStats.cost += safeNumber(day.totalCost)
    agentMap.set(agent, agentStats)
    const month = (day.date as string).slice(0, 7)
    const monthStats = monthMap.get(month) || { tokens: 0, cost: 0 }
    monthStats.tokens += safeNumber(day.totalTokens)
    monthStats.cost += safeNumber(day.totalCost)
    monthMap.set(month, monthStats)
    if (day.modelBreakdowns && day.modelBreakdowns.length > 0) {
      for (const breakdown of day.modelBreakdowns) {
        // Skip if modelName is undefined or null
        if (!breakdown.modelName) continue

        const currentTokens = modelMap.get(breakdown.modelName) || 0
        modelMap.set(
          breakdown.modelName,
          currentTokens +
            safeNumber(breakdown.inputTokens) +
            safeNumber(breakdown.outputTokens) +
            safeNumber(breakdown.cacheCreationTokens) +
            safeNumber(breakdown.cacheReadTokens)
        )
      }
    } else if (day.models && typeof day.models === 'object') {
      for (const [model, modelData] of Object.entries(
        day.models as Record<string, unknown>
      )) {
        const data =
          modelData && typeof modelData === 'object'
            ? (modelData as Record<string, unknown>)
            : {}
        const modelTokens =
          typeof modelData === 'number'
            ? modelData
            : safeNumber(data.totalTokens || data.tokens)
        modelMap.set(
          model,
          (modelMap.get(model) || 0) +
            (modelTokens || safeNumber(day.totalTokens))
        )
      }
    } else if (day.modelsUsed && day.modelsUsed.length > 0) {
      // Fallback to modelsUsed if no breakdowns
      for (const model of day.modelsUsed) {
        // Skip if model is undefined or null
        if (!model) continue

        const currentTokens = modelMap.get(model) || 0
        modelMap.set(
          model,
          currentTokens + safeNumber(day.totalTokens) / day.modelsUsed.length
        )
      }
    }
  }

  // Top models
  const topModels = Array.from(modelMap.entries())
    .filter(([model]) => model != null && model !== '') // Filter out null/undefined/empty models
    .map(([model, tokens]) => ({
      model: model.replace('claude-', '').replace(/-\d{8}/g, ''),
      tokens,
      percentage:
        totals.totalTokens > 0 ? (tokens / totals.totalTokens) * 100 : 0,
    }))
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, 5)

  // Find peak day
  const peakDayData = dailyRows
    .filter(day => day.date)
    .reduce(
      (max, day) => (day.totalTokens > max.totalTokens ? day : max),
      dailyRows[0]
    )

  const peakDay = new Date(peakDayData.date || '').toLocaleDateString('en-US', {
    weekday: 'long',
  })

  // Peak hour - not available in daily data
  const peakHour = undefined

  console.log('[Ccusage Daily Parser] Parsed stats:', {
    totalTokens: totals.totalTokens,
    totalCost: totals.totalCost,
    activeDays: dailyData.length,
    longestStreak,
    currentStreak: activeCurrentStreak,
    topModels: topModels.map(m => m.model),
  })

  return {
    year,
    totalTokens: totals.totalTokens,
    totalCost: totals.totalCost,
    activeDays: dailyData.length,
    currentStreak: activeCurrentStreak,
    longestStreak,
    totalSessions: dailyData.length, // Approximate: one session per day
    topModels,
    dailyData,
    peakDay,
    peakHour,
    outputTokens: totals.outputTokens,
    agentBreakdown: Array.from(agentMap.entries()).map(([agent, values]) => ({
      agent,
      ...values,
    })),
    monthlyTrend: Array.from(monthMap.entries()).map(([month, values]) => ({
      month,
      ...values,
    })),
  }
}
