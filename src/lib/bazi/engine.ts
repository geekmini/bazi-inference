import type { BaziResult } from './types'
import { getRawPillars, buildFourPillars, getNayin, getKongWang } from './pillars'
import { calcWuXingScore } from './wuxing'
import { assessStrength } from './strength'
import { detectPattern } from './pattern'
import { buildShenAnalysis } from './yongshen'
import { ZHI_CHONG, GAN_HE, ZHI_LIUHE, ZHI_SANHE } from './data/ganzhi'
import type { Zhi } from './types'

function detectInteractions(pillars: BaziResult['pillars']): string[] {
  const interactions: string[] = []
  const allGans = [pillars.year.gan, pillars.month.gan, pillars.day.gan, pillars.hour.gan]
  const allZhis = [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi, pillars.hour.zhi]

  for (const [g1, g2, wx, name] of GAN_HE) {
    if (allGans.includes(g1) && allGans.includes(g2))
      interactions.push(`天干：${g1}${g2}${name}化${wx}`)
  }
  for (let i = 0; i < allZhis.length; i++) {
    for (let j = i + 1; j < allZhis.length; j++) {
      if (ZHI_CHONG[allZhis[i] as Zhi] === allZhis[j])
        interactions.push(`地支：${allZhis[i]}${allZhis[j]}相冲`)
    }
  }
  for (const [z1, z2, wx] of ZHI_LIUHE) {
    if (allZhis.includes(z1) && allZhis.includes(z2))
      interactions.push(`六合：${z1}${z2}合${wx}`)
  }
  for (const [z1, z2, z3, wx] of ZHI_SANHE) {
    const has = [z1, z2, z3].filter(z => allZhis.includes(z))
    if (has.length === 3) interactions.push(`三合：${z1}${z2}${z3}合${wx}局`)
    else if (has.length === 2) interactions.push(`半合：${has.join('')}拱${wx}`)
  }
  return interactions
}

export function calcBazi(
  year: number,
  month: number,
  day: number,
  hour: number,
): BaziResult {
  const raw      = getRawPillars(year, month, day, hour)
  const pillars  = buildFourPillars(raw)
  const wuXingScore = calcWuXingScore(pillars)
  const strength    = assessStrength(pillars)
  const pattern     = detectPattern(pillars, wuXingScore)
  const analysis    = buildShenAnalysis(pillars, pattern)
  const nayin       = getNayin(pillars.day.gan, pillars.day.zhi)
  const kongWang    = getKongWang(pillars.day.gan, pillars.day.zhi)
  const interactions = detectInteractions(pillars)

  return {
    pillars,
    wuXingScore,
    dayMaster: pillars.day.gan,
    strength,
    pattern,
    analysis,
    nayin,
    kongWang,
    interactions,
  }
}
