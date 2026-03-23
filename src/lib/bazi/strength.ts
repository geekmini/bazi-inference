// Day master strength assessment — 子平真诠 method
import type { Gan, Zhi, FourPillars, StrengthResult } from './types'
import { SHISHEN, ZHANG_SHENG, STRONG_PHASES } from './data/ganzhi'
import { calcGanScore } from './wuxing'

// Get the two 比劫 stems for a given day master
function getBiJie(dm: Gan): Gan[] {
  const result: Gan[] = []
  for (const [target, ss] of Object.entries(SHISHEN[dm] ?? {})) {
    if (ss === '比' || ss === '劫') result.push(target as Gan)
  }
  return result
}

// Get the two 印枭 stems for a given day master
function getYinXiao(dm: Gan): Gan[] {
  const result: Gan[] = []
  for (const [target, ss] of Object.entries(SHISHEN[dm] ?? {})) {
    if (ss === '印' || ss === '枭') result.push(target as Gan)
  }
  return result
}

// Check if day master has a "root" in a branch (主气 or 中气 match)
function getRoot(dm: Gan, branches: Zhi[]): string {
  const strong: Zhi[] = []
  const medium: Zhi[] = []
  const weak: Zhi[] = []

  for (const zhi of branches) {
    const phase = ZHANG_SHENG[dm]?.[zhi]
    if (phase && STRONG_PHASES.includes(phase)) {
      strong.push(zhi)
    } else if (phase && ['沐', '冠'].includes(phase)) {
      medium.push(zhi)
    } else if (phase && ['养', '胎'].includes(phase)) {
      weak.push(zhi)
    }
  }

  const parts: string[] = []
  if (strong.length) parts.push(`强根：${strong.join('')}`)
  if (medium.length) parts.push(`中根：${medium.join('')}`)
  if (weak.length) parts.push(`弱根：${weak.join('')}`)
  return parts.join('　') || '无根'
}

export function assessStrength(pillars: FourPillars): StrengthResult {
  const dm = pillars.day.gan
  const branches: Zhi[] = [
    pillars.year.zhi, pillars.month.zhi, pillars.day.zhi, pillars.hour.zhi,
  ]

  // Step 1: check for strong growth phase in month branch (月令)
  const monthPhase = ZHANG_SHENG[dm]?.[pillars.month.zhi]
  const hasMonthRoot = monthPhase ? STRONG_PHASES.includes(monthPhase) : false

  // Step 2: check any branch for strong phase
  let hasAnyRoot = hasMonthRoot
  for (const zhi of branches) {
    const ph = ZHANG_SHENG[dm]?.[zhi]
    if (ph && STRONG_PHASES.includes(ph)) {
      hasAnyRoot = true
      break
    }
  }

  // Step 3: numeric score — sum of 比+劫+印+枭 stem scores
  const ganScore = calcGanScore(pillars)
  const supportStems = [...getBiJie(dm), ...getYinXiao(dm)]
  let supportScore = 0
  for (const g of supportStems) {
    supportScore += ganScore[g] ?? 0
  }

  // Benchmark from original code: 29
  const isStrong = hasAnyRoot || supportScore >= 29

  const roots = getRoot(dm, branches)

  const description = isStrong
    ? `身强（支力${hasAnyRoot ? '有根' : ''}，扶抑分${supportScore}）`
    : `身弱（无强根，扶抑分${supportScore}/29）`

  return { isStrong, score: supportScore, roots, description }
}
