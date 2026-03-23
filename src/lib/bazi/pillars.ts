import type { Gan, Zhi, Pillar, FourPillars } from './types'
import { GAN_WUXING, ZHI_WUXING, ZHI_HIDDEN, SHISHEN, ZHANG_SHENG, NAYIN, KONG_WANG } from './data/ganzhi'

// @ts-expect-error lunar-javascript has no type declarations
import { Solar } from 'lunar-javascript'

export interface RawPillars {
  yearGan: Gan
  yearZhi: Zhi
  monthGan: Gan
  monthZhi: Zhi
  dayGan: Gan
  dayZhi: Zhi
  hourGan: Gan
  hourZhi: Zhi
}

export function getRawPillars(
  year: number,
  month: number,
  day: number,
  hour: number,
): RawPillars {
  const solar = Solar.fromYmdHms(year, month, day, hour, 0, 0)
  const lunar = solar.getLunar()
  const ba = lunar.getEightChar()

  return {
    yearGan: ba.getYearGan() as Gan,
    yearZhi: ba.getYearZhi() as Zhi,
    monthGan: ba.getMonthGan() as Gan,
    monthZhi: ba.getMonthZhi() as Zhi,
    dayGan: ba.getDayGan() as Gan,
    dayZhi: ba.getDayZhi() as Zhi,
    hourGan: ba.getTimeGan() as Gan,
    hourZhi: ba.getTimeZhi() as Zhi,
  }
}

function buildPillar(gan: Gan, zhi: Zhi, dayMaster: Gan): Pillar {
  const shiShen = gan !== dayMaster ? SHISHEN[dayMaster]?.[gan] : undefined
  const zhangSheng = ZHANG_SHENG[dayMaster]?.[zhi]

  return {
    gan,
    zhi,
    ganWuXing: GAN_WUXING[gan],
    zhiWuXing: ZHI_WUXING[zhi],
    shiShen,
    zhangSheng,
    hiddenStems: ZHI_HIDDEN[zhi] ?? [],
  }
}

export function buildFourPillars(raw: RawPillars): FourPillars {
  const dm = raw.dayGan
  return {
    year:  buildPillar(raw.yearGan,  raw.yearZhi,  dm),
    month: buildPillar(raw.monthGan, raw.monthZhi, dm),
    day:   buildPillar(raw.dayGan,   raw.dayZhi,   dm),
    hour:  buildPillar(raw.hourGan,  raw.hourZhi,  dm),
  }
}

export function getNayin(gan: Gan, zhi: Zhi): string {
  return NAYIN[`${gan}${zhi}`] ?? ''
}

export function getKongWang(dayGan: Gan, dayZhi: Zhi): Zhi[] {
  return KONG_WANG[`${dayGan}${dayZhi}`] ?? []
}
