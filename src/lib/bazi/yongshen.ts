import type { Gan, Zhi, FourPillars, WuXing, ShenPath, ShenEnsemble, ShenAnalysis } from './types'
import type { PatternResult } from './types'
import { parseTiaohuo } from './data/tiaohuo'
import { YUE_DATA } from './data/yue'
import { SIZI_DATA } from './data/sizi'
import { GAN_WUXING, WUXING_SHENG, WUXING_KE } from './data/ganzhi'
import { getGejuAnalysis } from './pattern'

// 生我者 (finds x where WUXING_SHENG[x] = target)
function shengWo(target: WuXing): WuXing {
  return (Object.entries(WUXING_SHENG) as [WuXing, WuXing][]).find(([, v]) => v === target)![0]
}

// ── Text extraction ──────────────────────────────────────────────────────────

const GAN_STR = '甲乙丙丁戊己庚辛壬癸'
const GAN_SET = new Set(GAN_STR)

function gansToWx(chars: string): WuXing[] {
  const result: WuXing[] = []
  for (const c of chars) {
    if (GAN_SET.has(c)) {
      const wx = GAN_WUXING[c as Gan]
      if (wx && !result.includes(wx)) result.push(wx)
    }
  }
  return result
}

// 用神 patterns: primary "use this" keywords
const YONG_PATTERNS = [
  /先用([甲乙丙丁戊己庚辛壬癸]+)/g,
  /专用([甲乙丙丁戊己庚辛壬癸]+)/g,
  /取([甲乙丙丁戊己庚辛壬癸]+)为用/g,
  /([甲乙丙丁戊己庚辛壬癸]+)为用神/g,
  /([甲乙丙丁戊己庚辛壬癸]+)为尊/g,
  /端用([甲乙丙丁戊己庚辛壬癸]+)/g,
]

// 喜神 patterns: secondary "favorable" keywords
const XI_PATTERNS = [
  /喜([甲乙丙丁戊己庚辛壬癸]+)/g,
  /宜([甲乙丙丁戊己庚辛壬癸]+)/g,
  /次取([甲乙丙丁戊己庚辛壬癸]+)/g,
  /([甲乙丙丁戊己庚辛壬癸]+)佐之/g,
  /以([甲乙丙丁戊己庚辛壬癸]+)为佐/g,
  /加以([甲乙丙丁戊己庚辛壬癸]+)/g,
]

// 忌神 patterns: "avoid/taboo" keywords
const JI_PATTERNS = [
  /忌([甲乙丙丁戊己庚辛壬癸]+)/g,
  /不宜([甲乙丙丁戊己庚辛壬癸]+)/g,
  /畏([甲乙丙丁戊己庚辛壬癸]+)/g,
  /切忌([甲乙丙丁戊己庚辛壬癸]+)/g,
  /忌见([甲乙丙丁戊己庚辛壬癸]+)/g,
  /见([甲乙丙丁戊己庚辛壬癸]+)则凶/g,
  /([甲乙丙丁戊己庚辛壬癸]+)为病/g,
]

function extractByPatterns(text: string, patterns: RegExp[]): WuXing[] {
  const result: WuXing[] = []
  for (const re of patterns) {
    re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      for (const wx of gansToWx(m[1])) {
        if (!result.includes(wx)) result.push(wx)
      }
    }
  }
  return result
}

// ── Build one ShenPath per source ───────────────────────────────────────────

function tiaohuoPath(dm: Gan, monthZhi: Zhi): ShenPath {
  const { yong, xi, text } = parseTiaohuo(`${dm}${monthZhi}`)
  return {
    source: 'tiaohuo',
    label: '调候（穷通宝鉴·气候路）',
    fullText: text || '无调候记录',
    yong,
    xi,
    ji: [],   // tiaohuo compact format has no explicit 忌 signal
  }
}

function gejuPath(pattern: PatternResult, pillars: FourPillars): ShenPath {
  const { yong, xi, ji, text } = getGejuAnalysis(pattern, pillars)
  return {
    source: 'geju',
    label: `格局（子平真诠·${pattern.name}）`,
    fullText: text,
    yong,
    xi,
    ji,
  }
}

function yuePath(dm: Gan, monthZhi: Zhi): ShenPath {
  const text = YUE_DATA[`${dm}${monthZhi}`] ?? '（无记录）'
  return {
    source: 'yue',
    label: '穷通宝鉴（月令原文）',
    fullText: text,
    yong: extractByPatterns(text, YONG_PATTERNS),
    xi:   extractByPatterns(text, XI_PATTERNS),
    ji:   extractByPatterns(text, JI_PATTERNS),
  }
}

function siziPath(dm: Gan, hourGan: Gan, hourZhi: Zhi): ShenPath {
  const text = SIZI_DATA[`${dm}日${hourGan}${hourZhi}`] ?? '（无记录）'
  return {
    source: 'sizi',
    label: '三命通会（日时论命）',
    fullText: text,
    yong: extractByPatterns(text, YONG_PATTERNS),
    xi:   extractByPatterns(text, XI_PATTERNS),
    ji:   extractByPatterns(text, JI_PATTERNS),
  }
}

export function buildShenPaths(
  pillars: FourPillars,
  pattern: PatternResult,
): ShenPath[] {
  const dm       = pillars.day.gan
  const monthZhi = pillars.month.zhi
  const hourGan  = pillars.hour.gan
  const hourZhi  = pillars.hour.zhi
  return [
    tiaohuoPath(dm, monthZhi),
    gejuPath(pattern, pillars),
    yuePath(dm, monthZhi),
    siziPath(dm, hourGan, hourZhi),
  ]
}

// ── Ensemble voting ──────────────────────────────────────────────────────────

type PathSource = ShenPath['source']

const EXTREME_ZHI = new Set<Zhi>(['子', '午', '卯', '酉'])
const LIBRARY_ZHI = new Set<Zhi>(['辰', '戌', '丑', '未'])

const BASE_WEIGHTS: Record<PathSource, number> = {
  tiaohuo: 0.25,
  geju:    0.35,
  yue:     0.25,
  sizi:    0.15,
}

function voteElements(
  paths: ShenPath[],
  getElements: (p: ShenPath) => WuXing[],
  monthZhi: Zhi,
  isConge: boolean,
  label: string,
): ShenEnsemble {
  const votes: Record<WuXing, number> = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }
  const notes: string[] = []

  if (isConge) {
    // 从格: geju is authoritative
    const gejuElements = getElements(paths.find(p => p.source === 'geju')!)
    for (const el of gejuElements) votes[el] = 1.0
    notes.push('从格：以格局路一票否决')
  } else {
    const tiaohuoMult = EXTREME_ZHI.has(monthZhi) ? 1.5 : LIBRARY_ZHI.has(monthZhi) ? 0.7 : 1.0
    if (tiaohuoMult !== 1.0) {
      notes.push(tiaohuoMult > 1
        ? `四正月（${monthZhi}）调候×${tiaohuoMult}`
        : `四库月（${monthZhi}）调候×${tiaohuoMult}`)
    }

    // Weighted vote
    for (const path of paths) {
      let w = BASE_WEIGHTS[path.source]
      if (path.source === 'tiaohuo') w *= tiaohuoMult
      for (const el of getElements(path)) {
        votes[el] = (votes[el] ?? 0) + w
      }
    }

    // Consensus bonus: 2+ paths agree → ×1.5
    const consensus: WuXing[] = []
    for (const wx of ['金', '木', '水', '火', '土'] as WuXing[]) {
      const count = paths.filter(p => getElements(p).includes(wx)).length
      if (count >= 2) {
        votes[wx] = (votes[wx] ?? 0) * 1.5
        consensus.push(wx)
      }
    }
    if (consensus.length) notes.push(`共识加分：${consensus.join('、')} ×1.5`)
  }

  const sorted = (Object.entries(votes) as [WuXing, number][])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])

  const elements = sorted.slice(0, 2).map(([wx]) => wx)
  const topStr   = sorted.slice(0, 3).map(([wx, v]) => `${wx}（${(v * 100).toFixed(0)}）`).join('、')
  const conclusion = elements.length > 0
    ? `得分：${topStr}　→　${label}：${elements.join('、')}`
    : `${label}：三路结果分散`

  return {
    elements,
    votes,
    reasoning: [...notes, conclusion].join('　'),
  }
}

// ── Derive 仇/闲 from ji ensemble ────────────────────────────────────────────

function deriveChouXian(
  yong: WuXing[],
  xi: WuXing[],
  ji: WuXing[],
): { chou: WuXing[]; xian: WuXing[] } {
  const all: WuXing[] = ['金', '木', '水', '火', '土']
  const used = new Set([...yong, ...xi, ...ji])
  // 仇神 = what generates 忌神, excluding already-categorised
  const chou = [...new Set(
    ji.map(j => WUXING_SHENG[j]).filter(wx => !used.has(wx))
  )]
  const usedAll = new Set([...used, ...chou])
  const xian = all.filter(wx => !usedAll.has(wx))
  return { chou, xian }
}

// ── Fix 1: remove mutually-克 elements from 用神 ──────────────────────────────
// e.g. 用神=[金,木] → 金克木 → only keep 金 (higher score)
function deduplicateYong(ens: ShenEnsemble): ShenEnsemble {
  const { elements } = ens
  if (elements.length < 2) return ens
  const [a, b] = elements
  if (WUXING_KE[a] === b || WUXING_KE[b] === a) {
    return {
      ...ens,
      elements: [a],
      reasoning: ens.reasoning + `　（${b}与用神${a}相克，取最高分${a}）`,
    }
  }
  return ens
}

// ── Fix 2: anchor 喜神 to "生用神者" ─────────────────────────────────────────
// Path xi votes are used as a tiebreaker within the valid set {shengWo(yong)}.
// If path votes overlap with 用神 (same element), override with theoretical derivation.
function anchorXi(
  paths: ShenPath[],
  yongEls: WuXing[],
  jiEls: WuXing[],
  monthZhi: Zhi,
  isConge: boolean,
): ShenEnsemble {
  const rawXi = voteElements(paths, p => p.xi, monthZhi, isConge, '喜神')

  if (yongEls.length === 0) return rawXi

  // Theoretical candidates: elements that sheng any 用神 element,
  // excluding anything already in 用神 or 忌神
  const theoretical = [...new Set(yongEls.map(shengWo))]
    .filter(wx => !yongEls.includes(wx) && !jiEls.includes(wx))

  // Check if raw xi result overlaps with 用神 (meaningless to repeat used as喜)
  const overlapWithYong = rawXi.elements.some(el => yongEls.includes(el))

  // Check if raw xi result is within the valid theoretical set
  const allInTheory = rawXi.elements.length > 0 &&
    rawXi.elements.every(el => theoretical.includes(el))

  if (!overlapWithYong && allInTheory) return rawXi  // already correct

  // Re-rank theoretical candidates by path xi vote scores
  const ranked = theoretical
    .map(wx => [wx, rawXi.votes[wx] ?? 0] as [WuXing, number])
    .sort((a, b) => b[1] - a[1])

  const finalEls = ranked.length > 0 ? [ranked[0][0]] : theoretical.slice(0, 1)

  const note = overlapWithYong
    ? `　（喜神投票与用神重叠，按生用神关系锚定为${finalEls.join('、')}）`
    : `　（按用神${yongEls.join('、')}推导，喜神锚定为${finalEls.join('、')}）`

  return { elements: finalEls, votes: rawXi.votes, reasoning: rawXi.reasoning + note }
}

// ── Main entry point ─────────────────────────────────────────────────────────

export function buildShenAnalysis(
  pillars: FourPillars,
  pattern: PatternResult,
): ShenAnalysis {
  const paths    = buildShenPaths(pillars, pattern)
  const monthZhi = pillars.month.zhi
  const isConge  = pattern.code === '从'

  // 用神: vote, then remove any mutually-克 elements
  const yong = deduplicateYong(
    voteElements(paths, p => p.yong, monthZhi, isConge, '用神')
  )

  // 忌神: trust path votes directly (classical texts explicitly name what to avoid)
  const ji = voteElements(paths, p => p.ji, monthZhi, false, '忌神')

  // 喜神: path votes anchored to "生用神者"
  const xi = anchorXi(paths, yong.elements, ji.elements, monthZhi, isConge)

  const { chou, xian } = deriveChouXian(yong.elements, xi.elements, ji.elements)

  return { paths, yong, xi, ji, chou, xian }
}
