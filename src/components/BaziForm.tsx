import { useState } from 'react'
import { calcBaziAction } from '../actions/bazi'
import type { BaziResult } from '../lib/bazi/types'

interface Props {
  onResult: (r: BaziResult) => void
}

const HOURS = [
  { value: 23, label: '子时（23–1时）' }, { value: 1, label: '丑时（1–3时）' },
  { value: 3, label: '寅时（3–5时）' },  { value: 5, label: '卯时（5–7时）' },
  { value: 7, label: '辰时（7–9时）' },  { value: 9, label: '巳时（9–11时）' },
  { value: 11, label: '午时（11–13时）' },{ value: 13, label: '未时（13–15时）' },
  { value: 15, label: '申时（15–17时）' },{ value: 17, label: '酉时（17–19时）' },
  { value: 19, label: '戌时（19–21时）' },{ value: 21, label: '亥时（21–23时）' },
]

export default function BaziForm({ onResult }: Props) {
  const [year, setYear] = useState(1990)
  const [month, setMonth] = useState(6)
  const [day, setDay] = useState(15)
  const [hour, setHour] = useState(9)
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsPending(true)
    try {
      const { result, error } = await calcBaziAction(year, month, day, hour)
      if (error) setError(error)
      else if (result) onResult(result)
    } finally {
      setIsPending(false)
    }
  }

  const labelStyle: React.CSSProperties = {
    fontSize: '0.8rem',
    letterSpacing: '0.15em',
    color: 'var(--hui)',
    display: 'block',
    marginBottom: '0.3rem',
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem',
      }}>
        <div>
          <label style={labelStyle}>年</label>
          <input
            type="number"
            className="input-classic"
            value={year}
            min={1900}
            max={2100}
            onChange={e => setYear(Number(e.target.value))}
          />
        </div>
        <div>
          <label style={labelStyle}>月</label>
          <input
            type="number"
            className="input-classic"
            value={month}
            min={1}
            max={12}
            onChange={e => setMonth(Number(e.target.value))}
          />
        </div>
        <div>
          <label style={labelStyle}>日</label>
          <input
            type="number"
            className="input-classic"
            value={day}
            min={1}
            max={31}
            onChange={e => setDay(Number(e.target.value))}
          />
        </div>
        <div>
          <label style={labelStyle}>时辰</label>
          <select
            className="input-classic"
            value={hour}
            onChange={e => setHour(Number(e.target.value))}
          >
            {HOURS.map(h => (
              <option key={h.value} value={h.value}>{h.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p style={{ color: 'var(--zhu)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      <div style={{ textAlign: 'center' }}>
        <button
          type="submit"
          className="btn-classic"
          disabled={isPending}
          style={{ opacity: isPending ? 0.6 : 1 }}
        >
          {isPending ? '推算中…' : '起　命'}
        </button>
      </div>

      <p style={{
        textAlign: 'center',
        marginTop: '1rem',
        fontSize: '0.75rem',
        color: 'var(--hui)',
        letterSpacing: '0.1em',
      }}>
        公历输入　以节气划分月柱　以立春换年柱
      </p>
    </form>
  )
}
