import type { BaziResult } from '../lib/bazi/types'
import { calcBazi } from '../lib/bazi/engine'

export async function calcBaziAction(
  year: number,
  month: number,
  day: number,
  hour: number,
): Promise<{ result?: BaziResult; error?: string }> {
  try {
    const result = calcBazi(year, month, day, hour)
    return { result }
  } catch (e) {
    return { error: String(e) }
  }
}
