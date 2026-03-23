export type Gan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸'
export type Zhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥'
export type WuXing = '金' | '木' | '水' | '火' | '土'
export type ShiShen = '比' | '劫' | '食' | '伤' | '才' | '财' | '杀' | '官' | '枭' | '印'
export type ZhangSheng = '长' | '沐' | '冠' | '建' | '帝' | '衰' | '病' | '死' | '墓' | '绝' | '胎' | '养'

export interface Pillar {
  gan: Gan
  zhi: Zhi
  ganWuXing: WuXing
  zhiWuXing: WuXing
  shiShen?: ShiShen
  zhangSheng?: ZhangSheng
  hiddenStems: Array<{ gan: Gan; weight: number }>
}

export interface FourPillars {
  year: Pillar
  month: Pillar
  day: Pillar
  hour: Pillar
}

export interface WuXingScore {
  金: number
  木: number
  水: number
  火: number
  土: number
}

export interface StrengthResult {
  isStrong: boolean
  score: number
  roots: string
  description: string
}

export interface PatternResult {
  name: string
  code: string
  description: string
}

// One classical source, carrying separate extractions for 用/喜/忌
export interface ShenPath {
  source: 'tiaohuo' | 'geju' | 'yue' | 'sizi'
  label: string
  fullText: string   // original text for reference display
  yong: WuXing[]    // 用神 extracted from this source
  xi: WuXing[]      // 喜神 extracted from this source
  ji: WuXing[]      // 忌神 extracted from this source
}

// Ensemble result for one 神 type
export interface ShenEnsemble {
  elements: WuXing[]
  votes: Record<WuXing, number>
  reasoning: string
}

// Full five-god analysis
export interface ShenAnalysis {
  paths: ShenPath[]        // 4 source paths
  yong: ShenEnsemble       // 用神 ensemble
  xi: ShenEnsemble         // 喜神 ensemble
  ji: ShenEnsemble         // 忌神 ensemble
  chou: WuXing[]           // 仇神 (derived: 生忌神者)
  xian: WuXing[]           // 闲神 (derived: remainder)
}

export interface BaziResult {
  pillars: FourPillars
  wuXingScore: WuXingScore
  dayMaster: Gan
  strength: StrengthResult
  pattern: PatternResult
  analysis: ShenAnalysis
  nayin: string
  kongWang: Zhi[]
  interactions: string[]
}
