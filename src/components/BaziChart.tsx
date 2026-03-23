import type { BaziResult, WuXing, Pillar } from '../lib/bazi/types'

// 传统命盘：时柱在左，年柱在右
const WX_COLOR: Record<WuXing, string> = {
  金: '#7a6039', 木: '#2d5a1b', 水: '#1a3a5c', 火: '#8b1a1a', 土: '#6b4c2a',
}

const WX_BG: Record<WuXing, string> = {
  金: '#faf5e8', 木: '#edf5e8', 水: '#e8eef7', 火: '#f7e8e8', 土: '#f5ede0',
}


function GanZhiCell({ pillar, isDay, kongWang }: {
  pillar: Pillar
  isDay?: boolean
  kongWang: string[]
}) {
  const isKong = kongWang.includes(pillar.zhi)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0',
      minWidth: '64px',
    }}>
      {/* Heavenly Stem */}
      <div style={{
        width: '56px',
        padding: '6px 4px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2px',
        border: `1px solid ${WX_COLOR[pillar.ganWuXing]}`,
        background: WX_BG[pillar.ganWuXing],
      }}>
        <span style={{
          fontSize: '1.6rem',
          fontWeight: 500,
          lineHeight: 1,
          color: isDay ? 'var(--zhu)' : WX_COLOR[pillar.ganWuXing],
        }}>
          {pillar.gan}
        </span>
        <span style={{
          fontSize: '0.6rem',
          color: WX_COLOR[pillar.ganWuXing],
          lineHeight: 1,
          minHeight: '0.6rem',
          opacity: pillar.shiShen ? 1 : 0,
        }}>
          {pillar.shiShen ?? '　'}
        </span>
      </div>

      {/* Earthly Branch */}
      <div style={{
        width: '56px',
        padding: '6px 4px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2px',
        border: `1px solid ${WX_COLOR[pillar.zhiWuXing]}`,
        borderTop: 'none',
        background: WX_BG[pillar.zhiWuXing],
      }}>
        <span style={{
          fontSize: '1.6rem',
          fontWeight: 500,
          lineHeight: 1,
          color: isKong ? 'var(--hui)' : WX_COLOR[pillar.zhiWuXing],
          textDecoration: isKong ? 'line-through' : 'none',
        }}>
          {pillar.zhi}
        </span>
        <span style={{
          fontSize: '0.6rem',
          lineHeight: 1,
          minHeight: '0.6rem',
          color: isKong ? 'var(--hui)' : WX_COLOR[pillar.zhiWuXing],
          opacity: pillar.zhangSheng ? 1 : 0,
        }}>
          {pillar.zhangSheng ?? '　'}
        </span>
      </div>

      {/* Hidden stems */}
      <div style={{
        width: '56px',
        minHeight: '48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2px',
        background: '#faf7f2',
        border: '1px solid var(--border)',
        borderTop: 'none',
        padding: '4px 2px',
      }}>
        {pillar.hiddenStems.map(({ gan, weight }) => (
          <span key={gan} style={{
            fontSize: '0.65rem',
            color: WX_COLOR[pillar.zhiWuXing] || 'var(--hui)',
            opacity: 0.5 + (weight / 16),
          }}>
            {gan}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function BaziChart({ result }: { result: BaziResult }) {
  const { pillars, wuXingScore, dayMaster, strength, pattern, nayin, kongWang, interactions } = result

  // 传统命盘从右到左：年柱在右，时柱在左
  // 视觉上从左到右排列为：时 日 月 年
  const cols = [pillars.hour, pillars.day, pillars.month, pillars.year]
  const colLabels = ['时柱', '日柱', '月柱', '年柱']

  return (
    <div>
      {/* 命盘标题 */}
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '1rem',
        marginBottom: '1rem',
      }}>
        <h2 style={{ fontSize: '1rem', letterSpacing: '0.2em', fontWeight: 400 }}>
          四柱命盘
        </h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--hui)' }}>
          日主 <strong style={{ color: 'var(--zhu)' }}>{dayMaster}</strong>
          （{strength.description}）
        </span>
      </div>

      {/* 四柱 — 时柱在左，年柱在右（传统从右到左） */}
      <div className="panel-classic" style={{ marginBottom: '1.5rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1px',
        }}>
          {cols.map((pillar, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              {/* Pillar label */}
              <div style={{
                fontSize: '0.7rem',
                color: 'var(--hui)',
                letterSpacing: '0.1em',
                marginBottom: '4px',
              }}>
                {colLabels[i]}
              </div>
              <GanZhiCell
                pillar={pillar}
                isDay={i === 1}
                kongWang={kongWang}
              />
            </div>
          ))}
        </div>

        {/* 五行分布 */}
        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border)',
        }}>
          <div style={{
            fontSize: '0.75rem',
            color: 'var(--hui)',
            letterSpacing: '0.15em',
            marginBottom: '0.6rem',
          }}>
            五行力量
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            {(Object.entries(wuXingScore) as [WuXing, number][])
              .sort((a, b) => b[1] - a[1])
              .map(([wx, score]) => {
                const total = Object.values(wuXingScore).reduce((a, b) => a + b, 0)
                const pct = total > 0 ? (score / total) * 100 : 0
                return (
                  <div key={wx} style={{ textAlign: 'center', minWidth: '56px' }}>
                    <div style={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      color: WX_COLOR[wx],
                    }}>{wx}</div>
                    <div style={{
                      height: '3px',
                      background: WX_COLOR[wx],
                      width: '100%',
                      marginBottom: '2px',
                      opacity: 0.3 + (pct / 100) * 0.7,
                    }} />
                    <div style={{
                      fontSize: '0.7rem',
                      color: 'var(--hui)',
                    }}>{score}分</div>
                  </div>
                )
              })}
          </div>
        </div>

        {/* 纳音 格局 */}
        <div style={{
          marginTop: '1rem',
          display: 'flex',
          gap: '1.5rem',
          fontSize: '0.8rem',
          color: 'var(--mo-light)',
          flexWrap: 'wrap',
        }}>
          {nayin && <span>纳音：{nayin}</span>}
          {kongWang.length > 0 && (
            <span>旬空：{kongWang.join('')}（空亡）</span>
          )}
          <span>格局：{pattern.name}</span>
          {strength.roots !== '无根' && (
            <span>{strength.roots}</span>
          )}
        </div>

        {/* Interactions */}
        {interactions.length > 0 && (
          <div style={{
            marginTop: '0.8rem',
            fontSize: '0.75rem',
            color: 'var(--hui)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.8rem',
          }}>
            {interactions.map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
