import type { Gan, WuXing, FourPillars, WuXingScore } from './types'
import { GAN_WUXING, ZHI_HIDDEN } from './data/ganzhi'

// Score each element in the chart.
// Rules (from 子平真诠):
//   - Each heavenly stem = 5 pts
//   - Each earthly branch distributes its hidden stem weights
//   - Month branch is counted TWICE (月令双倍)
export function calcWuXingScore(pillars: FourPillars): WuXingScore {
  const score: WuXingScore = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }
  const ganScore: Partial<Record<Gan, number>> = {}

  const addGan = (g: Gan, pts: number) => {
    const wx = GAN_WUXING[g]
    score[wx] = (score[wx] || 0) + pts
    ganScore[g] = (ganScore[g] || 0) + pts
  }

  const allPillars = [pillars.year, pillars.month, pillars.day, pillars.hour]

  // Heavenly stems
  for (const p of allPillars) {
    addGan(p.gan, 5)
  }

  // Earthly branches — month branch counts twice
  const branchPillars = [
    pillars.year, pillars.month, pillars.month, // month doubled
    pillars.day, pillars.hour,
  ]
  for (const p of branchPillars) {
    for (const { gan, weight } of ZHI_HIDDEN[p.zhi] ?? []) {
      addGan(gan, weight)
    }
  }

  return score
}

// Per-stem scores (used for day master strength calc)
export function calcGanScore(pillars: FourPillars): Partial<Record<Gan, number>> {
  const ganScore: Partial<Record<Gan, number>> = {}

  const addGan = (g: Gan, pts: number) => {
    ganScore[g] = (ganScore[g] || 0) + pts
  }

  for (const p of [pillars.year, pillars.month, pillars.day, pillars.hour]) {
    addGan(p.gan, 5)
  }

  const branchPillars = [
    pillars.year, pillars.month, pillars.month,
    pillars.day, pillars.hour,
  ]
  for (const p of branchPillars) {
    for (const { gan, weight } of ZHI_HIDDEN[p.zhi] ?? []) {
      addGan(gan, weight)
    }
  }

  return ganScore
}

export function topElements(score: WuXingScore, n = 3): WuXing[] {
  return (Object.entries(score) as [WuXing, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([wx]) => wx)
}

export function weakestElements(score: WuXingScore, n = 2): WuXing[] {
  return (Object.entries(score) as [WuXing, number][])
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map(([wx]) => wx)
}
