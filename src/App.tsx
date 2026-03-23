import { useState } from 'react'
import BaziForm from './components/BaziForm'
import BaziChart from './components/BaziChart'
import YongshenPanel from './components/YongshenPanel'
import type { BaziResult } from './lib/bazi/types'

export default function App() {
  const [result, setResult] = useState<BaziResult | null>(null)

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
      <header style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{
          fontSize: '1.8rem',
          letterSpacing: '0.5em',
          color: 'var(--mo)',
          fontWeight: 400,
          marginBottom: '0.25rem',
        }}>
          八字推命
        </h1>
        <p style={{
          fontSize: '0.8rem',
          color: 'var(--hui)',
          letterSpacing: '0.4em',
        }}>
          四柱　五行　喜用神
        </p>
        <div style={{
          marginTop: '1rem',
          height: '1px',
          background: 'linear-gradient(to right, transparent, var(--border), transparent)',
        }} />
      </header>

      <main>
        <div className="panel-classic" style={{ marginBottom: '2rem' }}>
          <h2 style={{
            fontSize: '0.85rem',
            letterSpacing: '0.3em',
            color: 'var(--hui)',
            fontWeight: 400,
            marginBottom: '1.5rem',
          }}>
            输入生辰（公历）
          </h2>
          <BaziForm onResult={setResult} />
        </div>

        {result ? (
          <>
            <BaziChart result={result} />
            <YongshenPanel result={result} />
          </>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--hui)',
            fontSize: '0.85rem',
            letterSpacing: '0.2em',
          }}>
            <p>输入出生年月日时，推算四柱命盘与喜用神</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.7 }}>
              依据子平真诠　穷通宝鉴　三命通会
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
