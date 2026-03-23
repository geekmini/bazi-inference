// 格局判断 — 月令格局 (子平真诠 method)
import type { Gan, Zhi, FourPillars, WuXingScore, PatternResult, ShiShen, WuXing } from './types'
import { SHISHEN, ZHI_HIDDEN, GAN_WUXING } from './data/ganzhi'

// Jianlu: day master's 临官 is the month branch
const JIANLU: Array<[Gan, Zhi]> = [
  ['甲', '寅'], ['乙', '卯'], ['丙', '巳'], ['丁', '午'],
  ['戊', '巳'], ['己', '午'], ['庚', '申'], ['辛', '酉'],
  ['壬', '亥'], ['癸', '子'],
]

// Yang blade (阳刃): yang day master's 帝旺 in month branch
const YANG_REN: Array<[Gan, Zhi]> = [
  ['甲', '卯'], ['丙', '午'], ['戊', '午'], ['庚', '酉'], ['壬', '子'],
]

const PATTERN_NAMES: Record<string, string> = {
  '比': '建禄格', '劫': '阳刃格',
  '食': '食神格', '伤': '伤官格',
  '才': '偏财格', '财': '正财格',
  '杀': '七杀格', '官': '正官格',
  '枭': '偏印格', '印': '正印格',
}

// Check if a heavenly stem appears in the chart (year/month/hour pillars, not day)
function stemInChart(gan: Gan, pillars: FourPillars): boolean {
  return [pillars.year.gan, pillars.month.gan, pillars.hour.gan].includes(gan)
}

export function detectPattern(
  pillars: FourPillars,
  wuXingScore: WuXingScore,
): PatternResult {
  const dm = pillars.day.gan
  const monthZhi = pillars.month.zhi

  // Special: 从格 — one element dominates (>25 pts)
  const maxScore = Math.max(...Object.values(wuXingScore))
  if (maxScore > 25) {
    const domWx = (Object.entries(wuXingScore) as [string, number][])
      .find(([, v]) => v === maxScore)![0]
    return {
      name: `从${domWx}格`,
      code: '从',
      description: `${domWx}气独旺（${maxScore}分），命局从${domWx}`,
    }
  }

  // 建禄格
  if (JIANLU.some(([g, z]) => g === dm && z === monthZhi)) {
    return { name: '建禄格', code: '比', description: '日主临官居月令，建禄格' }
  }

  // 阳刃格
  if (YANG_REN.some(([g, z]) => g === dm && z === monthZhi)) {
    return { name: '阳刃格', code: '劫', description: '阳干帝旺居月令，阳刃格' }
  }

  // 月令藏干取格 — use dominant hidden stem of month branch
  const hidden = ZHI_HIDDEN[monthZhi]
  if (!hidden || hidden.length === 0) {
    return { name: '杂气格', code: '杂', description: '月令藏干不明' }
  }

  // Find dominant hidden stem that appears in heavenly stems (透干优先)
  const ssMap = SHISHEN[dm] ?? {}
  let patternCode: ShiShen | undefined

  for (const { gan } of hidden) {
    if (stemInChart(gan, pillars)) {
      const ss = ssMap[gan]
      if (ss && ss !== '比' && ss !== '劫') {
        patternCode = ss
        break
      }
    }
  }

  // Fallback: use the dominant hidden stem regardless
  if (!patternCode) {
    const dominantGan = hidden[0].gan
    const ss = ssMap[dominantGan]
    patternCode = ss as ShiShen
  }

  const name = PATTERN_NAMES[patternCode ?? ''] ?? `${patternCode}格`
  const descriptions: Record<string, string> = {
    '食': '食神格：月令食神当令，喜财运生扶，忌枭神夺食',
    '伤': '伤官格：伤官当令，喜财运泄秀，阴伤官可配印',
    '财': '正财格：财星当令，喜官杀护财，忌比劫夺财',
    '才': '偏财格：偏财当令，喜食伤生财，忌比劫夺财',
    '官': '正官格：正官当令，喜印绶护官、财星生官，忌伤官七杀混杀',
    '杀': '七杀格：七杀当令，喜食神制杀或阳刃驾杀，忌财生杀',
    '印': '正印格：印绶当令，喜官杀生印，忌财星坏印',
    '枭': '偏印格：枭神当令，喜官杀生印，忌财星坏印',
  }

  return {
    name,
    code: patternCode ?? '',
    description: descriptions[patternCode ?? ''] ?? `${name}：月令${patternCode}星当令`,
  }
}

// Pattern-based full analysis (子平真诠) — returns yong / xi / ji separately
export function getGejuAnalysis(pattern: PatternResult, pillars: FourPillars): {
  yong: WuXing[]
  xi: WuXing[]
  ji: WuXing[]
  text: string
} {
  const dm = pillars.day.gan
  const ssMap = SHISHEN[dm] ?? {}

  const ssToWx = (ss: string): WuXing | null => {
    for (const [g, rel] of Object.entries(ssMap)) {
      if (rel === ss) return GAN_WUXING[g as Gan] ?? null
    }
    return null
  }
  const get = (ss: string): WuXing[] => {
    const wx = ssToWx(ss)
    return wx ? [wx] : []
  }

  // Each pattern: { yong, xi, ji, text }
  const rules: Record<string, { yong: WuXing[]; xi: WuXing[]; ji: WuXing[]; text: string }> = {
    食: {
      yong: [...get('才'), ...get('财')],
      xi:   [...get('比'), ...get('劫')],
      ji:   [...get('枭')],
      text: '食神格：用财星（食神生财），喜身强比劫助食，忌枭神（偏印）夺食',
    },
    伤: {
      yong: [...get('才'), ...get('财')],
      xi:   [...get('印'), ...get('枭')],
      ji:   [...get('官')],
      text: '伤官格：用财（伤官生财），阴日主可配印，忌官星（伤官见官祸百端）',
    },
    财: {
      yong: [...get('官'), ...get('杀')],
      xi:   [...get('印'), ...get('枭')],
      ji:   [...get('比'), ...get('劫')],
      text: '正财格：用官星护财（财官双美），喜印绶身强，忌比劫夺财',
    },
    才: {
      yong: [...get('食'), ...get('伤')],
      xi:   [...get('官'), ...get('杀')],
      ji:   [...get('比'), ...get('劫')],
      text: '偏财格：用食伤生财，喜官星流通，忌比劫夺财',
    },
    官: {
      yong: [...get('印'), ...get('枭')],
      xi:   [...get('财'), ...get('才')],
      ji:   [...get('伤'), ...get('杀')],
      text: '正官格：用印绶护官（官印相生），喜财生官，忌伤官、七杀混杂',
    },
    杀: {
      yong: [...get('食'), ...get('伤')],
      xi:   [...get('印'), ...get('枭')],
      ji:   [...get('财'), ...get('才')],
      text: '七杀格：用食神制杀，或阳刃驾杀，喜杀印相生，忌财星生杀',
    },
    印: {
      yong: [...get('官'), ...get('杀')],
      xi:   [...get('比'), ...get('劫')],
      ji:   [...get('财'), ...get('才')],
      text: '正印格：用官杀生印（杀印相生），喜身强比劫，忌财星坏印',
    },
    枭: {
      yong: [...get('官'), ...get('杀')],
      xi:   [...get('比'), ...get('劫')],
      ji:   [...get('财'), ...get('食')],
      text: '偏印格：用官杀生印，忌财星坏印、食神被枭夺',
    },
    比: {
      yong: [...get('财'), ...get('才'), ...get('官'), ...get('杀')],
      xi:   [...get('印'), ...get('枭')],
      ji:   [...get('比'), ...get('劫')],
      text: '建禄格：用财官成格，喜印绶护身，忌比劫重叠散财',
    },
    劫: {
      yong: [...get('官'), ...get('杀')],
      xi:   [...get('财'), ...get('才')],
      ji:   [...get('比'), ...get('劫')],
      text: '阳刃格：用官杀制刃（刃合官杀），威权显赫，忌财生杀无制',
    },
    从: {
      yong: [],
      xi:   [],
      ji:   [],
      text: '从格：一气独旺，须顺从其势，喜助旺运，忌克制运',
    },
  }

  const rule = rules[pattern.code] ?? {
    yong: [] as WuXing[], xi: [] as WuXing[], ji: [] as WuXing[],
    text: `${pattern.name}：请参阅穷通宝鉴与三命通会原文`,
  }

  return {
    yong: [...new Set(rule.yong)],
    xi:   [...new Set(rule.xi)],
    ji:   [...new Set(rule.ji)],
    text: rule.text,
  }
}
