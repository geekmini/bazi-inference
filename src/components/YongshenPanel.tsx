import { useState } from 'react'
import type { BaziResult, WuXing, ShenPath, ShenEnsemble } from '../lib/bazi/types'
import { WUXING_SHENG } from '../lib/bazi/data/ganzhi'

// ── 命格张力检测 ──────────────────────────────────────────────────────────────

interface Tension {
  level: 'high' | 'medium'
  term: string       // 古典术语
  title: string      // 一句话描述
  detail: string     // 解释
}

function detectTensions(result: BaziResult): Tension[] {
  const tensions: Tension[] = []
  const { analysis, wuXingScore } = result
  const { yong, ji, chou } = analysis
  const yongEl = yong.elements[0]
  const jiEl   = ji.elements[0]

  if (!yongEl) return tensions

  // 1. 用神生忌神 → 喜忌交战
  if (jiEl && WUXING_SHENG[yongEl] === jiEl) {
    tensions.push({
      level: 'high',
      term: '喜忌交战',
      title: `用神${yongEl}生忌神${jiEl}`,
      detail: `${yongEl}生${jiEl}，用神发挥作用的同时也在壮大忌神。行${yongEl}大运时喜忌皆得，`
            + `需观察命局其他柱神能否起到制化作用。这是子平真诠所谓"喜忌交战"，`
            + `断命时应优先考察大运流年是否有调停之神。`,
    })
  }

  // 2. 仇神与用神重叠 → 仇神归位
  const overlap = chou.filter(c => yong.elements.includes(c))
  if (overlap.length > 0) {
    tensions.push({
      level: 'high',
      term: '仇神归位',
      title: `仇神与用神同为${overlap.join('、')}`,
      detail: `${overlap.join('、')}既是命局所需的用神，又是助长忌神${jiEl ?? ''}的仇神。`
            + `此元素进则助忌，退则失用，进退两难。`
            + `子平真诠称此为"喜用混杂"，命格本身含有内在矛盾，`
            + `富贵之中往往兼有隐患，需细看大运制化。`,
    })
  }

  // 3. 三路高度分散 → 三家分歧
  const maxVote = Math.max(...(Object.values(yong.votes) as number[]))
  if (maxVote < 0.3 && yong.elements.length > 0) {
    tensions.push({
      level: 'medium',
      term: '三家分歧',
      title: '调候、格局、古籍三路对用神各执一词',
      detail: `三路最高票不足总权重30%，说明此命格在三个体系中均无明确定论。`
            + `这通常意味着命格处于"中间地带"——调候角度与格局角度的需求不一致，`
            + `或日主强弱处于临界值。建议展开原典全文，结合流年大运具体分析。`,
    })
  }

  // 4. 用神虚浮 → 用神虚浮
  const total = Object.values(wuXingScore).reduce((a, b) => a + b, 0)
  const yongScore = wuXingScore[yongEl]
  if (total > 0 && yongScore / total < 0.10) {
    tensions.push({
      level: 'medium',
      term: '用神虚浮',
      title: `用神${yongEl}在命局中力量薄弱（${((yongScore / total) * 100).toFixed(0)}%）`,
      detail: `${yongEl}仅占全局五行力量的${((yongScore / total) * 100).toFixed(0)}%，`
            + `用神无根虚浮，难以发挥作用。`
            + `需行${yongEl}大运，或流年见${yongEl}旺地，方能补足命局所缺。`
            + `日常行事亦可借助${yongEl}对应的方位、颜色、职业来弥补。`,
    })
  }

  return tensions
}

// ── 张力提示卡 ───────────────────────────────────────────────────────────────

function TensionCard({ t }: { t: Tension }) {
  const [open, setOpen] = useState(false)
  const isHigh = t.level === 'high'
  return (
    <div style={{
      border: `1px solid ${isHigh ? '#c0392b' : 'var(--border)'}`,
      borderLeft: `3px solid ${isHigh ? '#c0392b' : 'var(--jin)'}`,
      background: isHigh ? '#fdf5f5' : '#faf7f0',
      marginBottom: '8px',
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', padding: '8px 12px', background: 'transparent',
          border: 'none', cursor: 'pointer', textAlign: 'left',
          display: 'flex', alignItems: 'center', gap: '10px',
          fontFamily: 'inherit',
        }}
      >
        <span style={{
          fontSize: '0.7rem', padding: '1px 6px',
          border: `1px solid ${isHigh ? '#c0392b' : 'var(--jin)'}`,
          color: isHigh ? '#c0392b' : 'var(--jin)',
          letterSpacing: '0.05em', flexShrink: 0,
        }}>{t.term}</span>
        <span style={{ fontSize: '0.82rem', color: 'var(--mo)', flex: 1 }}>{t.title}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--hui)' }}>{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <div style={{
          padding: '0 12px 10px 12px',
          fontSize: '0.78rem', color: 'var(--mo-light)',
          lineHeight: '1.9', borderTop: '1px solid var(--border)',
          paddingTop: '8px',
        }}>
          {t.detail}
        </div>
      )}
    </div>
  )
}

function TensionPanel({ result }: { result: BaziResult }) {
  const tensions = detectTensions(result)
  if (tensions.length === 0) return null
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{
        fontSize: '0.75rem', color: 'var(--hui)', letterSpacing: '0.15em',
        marginBottom: '8px',
      }}>
        命格张力提示
      </div>
      {tensions.map((t, i) => <TensionCard key={i} t={t} />)}
    </div>
  )
}

const WX_COLOR: Record<WuXing, string> = {
  金: '#7a6039', 木: '#2d5a1b', 水: '#1a3a5c', 火: '#8b1a1a', 土: '#6b4c2a',
}
const SOURCE_ICON: Record<ShenPath['source'], string> = {
  tiaohuo: '〇', geju: '△', yue: '□', sizi: '◇',
}

function WxChips({ elements, dim }: { elements: WuXing[]; dim?: boolean }) {
  if (elements.length === 0) return <span style={{ color: 'var(--hui)', fontSize: '0.75rem' }}>—</span>
  return (
    <span style={{ display: 'inline-flex', gap: '4px', flexWrap: 'wrap' }}>
      {elements.map(wx => (
        <span key={wx} style={{ color: dim ? 'var(--hui)' : WX_COLOR[wx], fontWeight: 500, fontSize: '0.9rem' }}>{wx}</span>
      ))}
    </span>
  )
}

function PathRow({ path, field }: { path: ShenPath; field: 'yong' | 'xi' | 'ji' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: '0.8rem',
    }}>
      <span style={{ color: 'var(--jin)', width: '12px', flexShrink: 0 }}>{SOURCE_ICON[path.source]}</span>
      <span style={{ color: 'var(--hui)', width: '140px', flexShrink: 0, fontSize: '0.75rem' }}>{path.label}</span>
      <WxChips elements={path[field]} />
    </div>
  )
}

function EnsembleBar({ ensemble }: { ensemble: ShenEnsemble }) {
  const sorted = (Object.entries(ensemble.votes) as [WuXing, number][])
    .filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
  const max = sorted[0]?.[1] ?? 1
  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginBottom: '6px' }}>
        {sorted.map(([wx, v]) => (
          <div key={wx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '16px', fontSize: '0.75rem', color: WX_COLOR[wx], fontWeight: 500 }}>{wx}</span>
            <div style={{ flex: 1, height: '5px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(v / max) * 100}%`, background: WX_COLOR[wx], borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--hui)', minWidth: '24px' }}>{(v * 100).toFixed(0)}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--hui)', fontStyle: 'italic' }}>{ensemble.reasoning}</div>
    </div>
  )
}

function ShenSection({ title, sublabel, field, paths, ensemble, badRole }: {
  title: string; sublabel: string; field: 'yong' | 'xi' | 'ji'
  paths: ShenPath[]; ensemble: ShenEnsemble; badRole?: boolean
}) {
  const titleColor = badRole ? 'var(--zhu)' : 'var(--mo)'
  return (
    <div style={{ marginBottom: '1.2rem', border: '1px solid var(--border)', background: '#faf7f2' }}>
      <div style={{
        padding: '8px 12px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'baseline', gap: '8px',
        background: badRole ? '#fdf2f2' : '#f7f2ea',
      }}>
        <span style={{ fontWeight: 500, color: titleColor, letterSpacing: '0.15em', fontSize: '0.9rem' }}>{title}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--hui)' }}>{sublabel}</span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
          {ensemble.elements.length > 0
            ? ensemble.elements.map(wx => (
              <span key={wx} style={{ background: WX_COLOR[wx], color: '#fff', fontSize: '0.75rem', padding: '1px 8px', letterSpacing: '0.1em' }}>{wx}</span>
            ))
            : <span style={{ fontSize: '0.75rem', color: 'var(--hui)' }}>待定</span>
          }
        </span>
      </div>
      <div style={{ padding: '4px 12px 0' }}>
        {paths.map(path => <PathRow key={path.source} path={path} field={field} />)}
      </div>
      <div style={{ padding: '8px 12px 10px' }}>
        <EnsembleBar ensemble={ensemble} />
      </div>
    </div>
  )
}

function DerivedRow({ label, sublabel, elements, badRole }: {
  label: string; sublabel: string; elements: WuXing[]; badRole?: boolean
}) {
  return (
    <tr style={{ borderBottom: '1px solid var(--border)' }}>
      <td style={{ padding: '6px 10px', width: '52px', whiteSpace: 'nowrap', borderRight: '1px solid var(--border)', color: badRole ? 'var(--zhu)' : 'var(--hui)', fontWeight: badRole ? 500 : 400, fontSize: '0.82rem', letterSpacing: '0.1em' }}>{label}</td>
      <td style={{ padding: '6px 8px', width: '72px', fontSize: '0.7rem', color: 'var(--hui)', borderRight: '1px solid var(--border)' }}>{sublabel}</td>
      <td style={{ padding: '6px 10px' }}><WxChips elements={elements} dim={!badRole} /></td>
    </tr>
  )
}

function ClassicalRef({ paths }: { paths: ShenPath[] }) {
  const [open, setOpen] = useState(false)
  const longPaths = paths.filter(p => p.source === 'yue' || p.source === 'sizi')
  return (
    <div style={{ marginTop: '1.2rem', border: '1px solid var(--border)' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', padding: '8px 12px', background: 'transparent', border: 'none',
        cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px',
        fontFamily: 'inherit', fontSize: '0.8rem', color: 'var(--hui)', letterSpacing: '0.1em',
      }}>
        <span>{open ? '▾' : '▸'}</span>
        <span>原典全文参考（穷通宝鉴 · 三命通会）</span>
      </button>
      {open && (
        <div style={{ borderTop: '1px solid var(--border)' }}>
          {longPaths.map(path => (
            <div key={path.source} style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--jin)', marginBottom: '6px', letterSpacing: '0.1em' }}>
                {SOURCE_ICON[path.source]} {path.label}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--mo-light)', lineHeight: '1.9', whiteSpace: 'pre-wrap', maxHeight: '14rem', overflowY: 'auto' }}>
                {path.fullText}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function YongshenPanel({ result }: { result: BaziResult }) {
  const { analysis, pattern } = result
  const { paths, yong, xi, ji, chou, xian } = analysis

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', padding: '10px 14px', background: '#faf5ec', border: '1px solid var(--border)' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--hui)', letterSpacing: '0.15em', marginRight: '10px' }}>格　局</span>
        <span style={{ fontSize: '0.95rem', color: 'var(--mo)', fontWeight: 500 }}>{pattern.name}</span>
        <span style={{ fontSize: '0.78rem', color: 'var(--mo-light)', marginLeft: '10px' }}>{pattern.description}</span>
      </div>

      <TensionPanel result={result} />

      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '0.9rem', letterSpacing: '0.25em', fontWeight: 400, color: 'var(--mo)', margin: '0 0 4px' }}>五神三路推断</h2>
        <p style={{ fontSize: '0.72rem', color: 'var(--hui)', margin: 0 }}>调候〇　格局△　穷通宝鉴□　三命通会◇　各路分别提取，分类投票</p>
      </div>

      <ShenSection title="用神" sublabel="命局核心支柱" field="yong" paths={paths} ensemble={yong} />
      <ShenSection title="喜神" sublabel="生扶用神者" field="xi" paths={paths} ensemble={xi} />
      <ShenSection title="忌神" sublabel="克制用神者" field="ji" paths={paths} ensemble={ji} badRole />

      <div style={{ border: '1px solid var(--border)', marginBottom: '1.2rem' }}>
        <div style={{ padding: '6px 12px', fontSize: '0.72rem', color: 'var(--hui)', letterSpacing: '0.1em', borderBottom: '1px solid var(--border)', background: '#f7f2ea' }}>
          衍生推导（由忌神反推）
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <DerivedRow label="仇神" sublabel="生忌神者" elements={chou} badRole />
            <DerivedRow label="闲神" sublabel="中性无关" elements={xian} />
          </tbody>
        </table>
      </div>

      <ClassicalRef paths={paths} />
    </div>
  )
}
