import { useEffect, useState, useRef } from 'react'
import { supabase } from '../../lib/supabase.js'
import { generateMockData } from '../../lib/mockDashboard.js'
import styles from './Dashboard.module.css'

// ── helpers ────────────────────────────────────────────────────────────────────
const R  = (n) => Number(n || 0).toFixed(2).replace('.', ',')
const Rk = (n) => {
  const v = Number(n || 0)
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace('.', ',')}k`
  return v.toFixed(0)
}
const pct = (a, b) => (b ? ((a / b) * 100).toFixed(0) : '0')

function lastNDays(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (n - 1 - i))
    return d.toISOString().split('T')[0]
  })
}

const STORE_CODE = 'NORDESTAO'
const ADMIN_PASS = 'demo2026'

// ── Admin login ────────────────────────────────────────────────────────────────
function AdminLogin({ onLogin }) {
  const [code, setCode] = useState('')
  const [pass, setPass] = useState('')
  const [err,  setErr]  = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (code.trim().toUpperCase() === STORE_CODE && pass === ADMIN_PASS) {
      onLogin()
    } else {
      setErr(true)
    }
  }

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <p className={styles.loginBrand}>QR OFERTAS</p>
        <h1 className={styles.loginTitle}>Acesso do Varejista</h1>
        <p className={styles.loginDesc}>
          Acompanhe vendas recuperadas, rupturas e comissões em tempo real.
        </p>
        <form onSubmit={submit} className={styles.loginForm}>
          <label className={styles.loginLabel}>Código da Loja</label>
          <input
            className={`${styles.loginInput} ${err ? styles.loginInputErr : ''}`}
            value={code}
            onChange={e => { setCode(e.target.value); setErr(false) }}
            placeholder="Ex: NORDESTAO"
            autoComplete="username"
          />
          <label className={styles.loginLabel}>Senha</label>
          <input
            type="password"
            className={`${styles.loginInput} ${err ? styles.loginInputErr : ''}`}
            value={pass}
            onChange={e => { setPass(e.target.value); setErr(false) }}
            placeholder="Senha de acesso"
            autoComplete="current-password"
          />
          {err && <p className={styles.loginError}>Código ou senha incorretos.</p>}
          <button type="submit" className={styles.loginBtn}>Entrar no Dashboard</button>
        </form>
        <p className={styles.loginHint}>Demo: código NORDESTAO · senha demo2026</p>
      </div>
    </div>
  )
}

// ── Bar chart (SVG) ────────────────────────────────────────────────────────────
function BarChart({ items }) {
  const max   = Math.max(...items.map(i => i.value), 1)
  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const PAD_L = 52, PAD_B = 28, PAD_T = 16, PAD_R = 8
  const VW = 800, VH = 220
  const iW  = VW - PAD_L - PAD_R
  const iH  = VH - PAD_B - PAD_T
  const bW  = Math.max(4, iW / items.length - 3)
  const gap  = iW / items.length

  return (
    <svg className={styles.svg} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none">
      {/* grid lines + y-axis labels */}
      {ticks.map(t => {
        const y = PAD_T + iH * (1 - t)
        return (
          <g key={t}>
            <line x1={PAD_L} y1={y} x2={VW - PAD_R} y2={y}
              stroke={t === 0 ? '#94a3b8' : '#e2e8f0'} strokeWidth={t === 0 ? 1 : 1} />
            <text x={PAD_L - 6} y={y + 4} textAnchor="end" fontSize={11} fill="#94a3b8" fontFamily="inherit">
              {t === 0 ? '0' : `R$${Rk(max * t)}`}
            </text>
          </g>
        )
      })}

      {/* bars + x-axis labels */}
      {items.map((item, i) => {
        const bH  = Math.max(item.value > 0 ? 3 : 0, (item.value / max) * iH)
        const x   = PAD_L + gap * i + (gap - bW) / 2
        const y   = PAD_T + iH - bH
        return (
          <g key={i}>
            <rect x={x} y={y} width={bW} height={bH} fill="#C8102E" rx={2} />
            <text
              x={PAD_L + gap * i + gap / 2}
              y={VH - 6}
              textAnchor="middle"
              fontSize={9}
              fill="#94a3b8"
              fontFamily="inherit"
            >
              {item.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ── Main dashboard ─────────────────────────────────────────────────────────────
export default function Dashboard({ storeId = 'nordestao-001' }) {
  const [authed,   setAuthed]   = useState(() => sessionStorage.getItem('qro_admin') === '1')
  const [revenue,  setRevenue]  = useState([])
  const [rupturas, setRupturas] = useState([])
  const [events,   setEvents]   = useState([])
  const [billing,  setBilling]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [period,   setPeriod]   = useState('semana')
  const [isMock,   setIsMock]   = useState(false)

  const handleLogin  = () => { sessionStorage.setItem('qro_admin', '1'); setAuthed(true) }
  const handleLogout = () => { sessionStorage.removeItem('qro_admin');    setAuthed(false) }

  useEffect(() => {
    if (authed) fetchAll()
  }, [authed, period])

  async function fetchAll() {
    setLoading(true)
    const cutoff = period === 'hoje'
      ? new Date(new Date().setHours(0, 0, 0, 0)).toISOString()
      : new Date(Date.now() - (period === 'semana' ? 7 : 30) * 86400000).toISOString()

    try {
      const [rev, rup, ev, bill] = await Promise.all([
        supabase.from('revenue_records').select('*').eq('store_id', storeId)
          .gte('created_at', cutoff).order('created_at', { ascending: false }),
        supabase.from('ruptura_alerts').select('*').eq('store_id', storeId)
          .order('created_at', { ascending: false }).limit(10),
        supabase.from('events').select('event_type,corredor,product_name,category,created_at')
          .eq('store_id', storeId).gte('created_at', cutoff).order('created_at', { ascending: false }).limit(300),
        supabase.from('billing_periods').select('*').eq('store_id', storeId)
          .eq('period_month', new Date().toISOString().slice(0, 7)).maybeSingle(),
      ])

      if ((rev.data?.length || 0) > 0) {
        setRevenue(rev.data); setRupturas(rup.data || [])
        setEvents(ev.data || []); setBilling(bill.data || null)
        setIsMock(false)
      } else {
        throw new Error('empty')
      }
    } catch {
      const mock = generateMockData(period)
      setRevenue(mock.revenue); setRupturas(mock.rupturas)
      setEvents(mock.events);   setBilling(mock.billing)
      setIsMock(true)
    }
    setLoading(false)
  }

  // ── Derived data ─────────────────────────────────────────────────────────────
  const totalSales     = revenue.reduce((s, r) => s + Number(r.price_paid     || 0), 0)
  const totalDiscounts = revenue.reduce((s, r) => s + Number(r.discount_given || 0), 0)
  const totalComm      = revenue.reduce((s, r) => s + Number(r.commission_due || 0), 0)
  const subFee         = Number(billing?.subscription_fee || 299.90)
  const scans          = events.filter(e => e.event_type === 'qr_scan').length
  const convRate       = scans > 0 ? pct(revenue.length, scans) : '0'
  const roi            = totalSales > 0 ? ((totalSales / subFee) * 100).toFixed(0) : '0'
  const roiX           = totalSales > 0 ? (totalSales / subFee).toFixed(2).replace('.', ',') : '0,00'

  // Chart items
  const nDays = period === 'hoje' ? 1 : period === 'semana' ? 7 : 30
  const chartItems = period === 'hoje'
    ? Array.from({ length: 18 }, (_, i) => {
        const h = i + 6
        const v = revenue.filter(r => new Date(r.created_at).getHours() === h)
                         .reduce((s, r) => s + Number(r.price_paid || 0), 0)
        return { label: `${h}h`, value: v }
      })
    : lastNDays(nDays).map(day => ({
        label: day.slice(8),
        value: revenue.filter(r => r.created_at?.slice(0, 10) === day)
                      .reduce((s, r) => s + Number(r.price_paid || 0), 0),
      }))

  // Top products
  const topProducts = Object.values(
    revenue.reduce((acc, r) => {
      const k = r.product_name || '?'
      if (!acc[k]) acc[k] = { name: k, category: r.category || 'Geral', total: 0, count: 0, discount: 0 }
      acc[k].total   += Number(r.price_paid    || 0)
      acc[k].count   += 1
      acc[k].discount += Number(r.discount_given || 0)
      return acc
    }, {})
  ).sort((a, b) => b.count - a.count).slice(0, 6)

  // By corridor
  const byCorredor = Object.values(
    revenue.reduce((acc, r) => {
      const c = r.corredor || 0
      if (!acc[c]) acc[c] = { corredor: c, total: 0, count: 0 }
      acc[c].total += Number(r.price_paid || 0)
      acc[c].count += 1
      return acc
    }, {})
  ).sort((a, b) => b.count - a.count)
  const maxCorr = Math.max(...byCorredor.map(c => c.count), 1)

  const ruptPending = rupturas.filter(r => !r.resolvida)

  const periodLabel = { hoje: 'Hoje', semana: 'Últimos 7 dias', mes: 'Últimos 30 dias' }[period]
  const monthLabel  = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  if (!authed) return <AdminLogin onLogin={handleLogin} />

  return (
    <div className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.headerBrand}>QR Ofertas</span>
          <span className={styles.headerSep}>/</span>
          <span className={styles.headerStore}>Nordestão</span>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.periodTabs}>
            {['hoje', 'semana', 'mes'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={period === p ? styles.tabActive : styles.tab}
              >
                {p === 'hoje' ? 'Hoje' : p === 'semana' ? '7 dias' : '30 dias'}
              </button>
            ))}
          </div>
          <button onClick={handleLogout} className={styles.logoutBtn}>Sair</button>
        </div>
      </header>

      {/* ── Body ── */}
      <main className={styles.body}>

        {isMock && (
          <div className={styles.mockBanner}>
            Dados de demonstração. Conecte o Supabase para ver dados reais.
          </div>
        )}

        {ruptPending.length > 0 && (
          <div className={styles.alertBanner}>
            {ruptPending.length} produto{ruptPending.length > 1 ? 's' : ''} em falta detectado{ruptPending.length > 1 ? 's' : ''} nesta semana. Veja abaixo.
          </div>
        )}

        {loading ? (
          <div className={styles.loadingWrap}><div className={styles.spinner} /></div>
        ) : (<>

          {/* KPIs */}
          <div className={styles.kpiGrid}>
            <div className={styles.kpi}>
              <p className={styles.kpiLabel}>VENDAS RECUPERADAS</p>
              <p className={styles.kpiValue} style={{ color: '#C8102E' }}>{revenue.length}</p>
              <p className={styles.kpiSub}>{scans} scans · {convRate}% conversão</p>
            </div>
            <div className={styles.kpi}>
              <p className={styles.kpiLabel}>FATURAMENTO RECUPERADO</p>
              <p className={styles.kpiValue} style={{ color: '#004B87' }}>R$ {R(totalSales)}</p>
              <p className={styles.kpiSub}>Ticket médio R$ {R(totalSales / (revenue.length || 1))}</p>
            </div>
            <div className={styles.kpi}>
              <p className={styles.kpiLabel}>DESCONTOS CONCEDIDOS</p>
              <p className={styles.kpiValue} style={{ color: '#F47920' }}>R$ {R(totalDiscounts)}</p>
              <p className={styles.kpiSub}>{pct(totalDiscounts, totalSales + totalDiscounts)}% do preço original médio</p>
            </div>
            <div className={styles.kpi}>
              <p className={styles.kpiLabel}>COMISSÃO QR OFERTAS</p>
              <p className={styles.kpiValue} style={{ color: '#009639' }}>R$ {R(totalComm)}</p>
              <p className={styles.kpiSub}>3% sobre vendas confirmadas</p>
            </div>
          </div>

          {/* ROI strip */}
          <div className={styles.roiStrip}>
            <div className={styles.roiText}>
              <span className={styles.roiLabel}>RETORNO SOBRE INVESTIMENTO</span>
              <span className={styles.roiValue}>{roi}%</span>
              <span className={styles.roiSub}>
                Para cada R$&nbsp;1,00 investido, a loja recuperou R$&nbsp;{roiX} em vendas
              </span>
            </div>
            <div className={styles.roiBarWrap}>
              <div className={styles.roiBarTrack}>
                <div className={styles.roiBarFill} style={{ width: `${Math.min(parseInt(roi) / 5, 100)}%` }} />
              </div>
              <p className={styles.roiBarLegend}>Meta: 500% ROI</p>
            </div>
          </div>

          {/* Bar chart */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.cardTitle}>FATURAMENTO RECUPERADO · {periodLabel.toUpperCase()}</p>
            </div>
            <div className={styles.chartWrap}>
              <BarChart items={chartItems} />
            </div>
          </div>

          {/* Two-column: top products + corredores */}
          <div className={styles.row2}>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.cardTitle}>TOP PRODUTOS</p>
              </div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>#</th>
                    <th className={styles.th}>Produto</th>
                    <th className={styles.th}>Categoria</th>
                    <th className={styles.thR}>Vendas</th>
                    <th className={styles.thR}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.length === 0
                    ? <tr><td colSpan={5} className={styles.tdEmpty}>Sem dados</td></tr>
                    : topProducts.map((p, i) => (
                      <tr key={i} className={styles.tr}>
                        <td className={styles.tdMuted}>{i + 1}</td>
                        <td className={styles.td}>{p.name}</td>
                        <td className={styles.tdMuted}>{p.category}</td>
                        <td className={styles.tdR}>{p.count}</td>
                        <td className={styles.tdRBold}>R$&nbsp;{R(p.total)}</td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.cardTitle}>VENDAS POR CORREDOR</p>
              </div>
              {byCorredor.length === 0
                ? <p className={styles.empty}>Sem dados</p>
                : byCorredor.map((c, i) => (
                  <div key={i} className={styles.corrRow}>
                    <span className={styles.corrLabel}>Corredor {c.corredor}</span>
                    <div className={styles.corrTrack}>
                      <div
                        className={styles.corrBar}
                        style={{ width: `${(c.count / maxCorr) * 100}%` }}
                      />
                    </div>
                    <span className={styles.corrMeta}>{c.count} vendas</span>
                    <span className={styles.corrValue}>R$&nbsp;{R(c.total)}</span>
                  </div>
                ))
              }
            </div>
          </div>

          {/* Rupturas */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.cardTitle}>
                RUPTURAS DE ESTOQUE
              </p>
              {ruptPending.length > 0 &&
                <span className={styles.badge}>{ruptPending.length} pendentes</span>
              }
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Produto buscado</th>
                  <th className={styles.th}>Marca desejada</th>
                  <th className={styles.thC}>Corredor</th>
                  <th className={styles.thC}>Buscas</th>
                  <th className={styles.thC}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rupturas.length === 0
                  ? <tr><td colSpan={5} className={styles.tdEmpty}>Nenhuma ruptura detectada</td></tr>
                  : rupturas.map((r, i) => (
                    <tr key={i} className={`${styles.tr} ${!r.resolvida ? styles.trAlert : ''}`}>
                      <td className={styles.td}>{r.produto_buscado}</td>
                      <td className={styles.tdMuted}>{r.brand_desejada || 'N/A'}</td>
                      <td className={styles.tdC}>{r.corredor}</td>
                      <td className={styles.tdC}>{r.contagem}</td>
                      <td className={styles.tdC}>
                        <span className={r.resolvida ? styles.chipOk : styles.chipAlert}>
                          {r.resolvida ? 'Resolvida' : 'Em falta'}
                        </span>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

          {/* Billing + ROI breakdown */}
          <div className={styles.row2}>
            <div className={`${styles.card} ${styles.cardBlue}`}>
              <p className={styles.cardTitleWhite}>
                FATURA DO MÊS · {monthLabel.toUpperCase()}
              </p>
              <table className={styles.tableDark}>
                <tbody>
                  <tr>
                    <td>Mensalidade QR Ofertas</td>
                    <td className={styles.tdDarkR}>R$ {R(subFee)}</td>
                  </tr>
                  <tr>
                    <td>Comissão sobre vendas (3%)</td>
                    <td className={styles.tdDarkR}>R$ {R(totalComm)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className={styles.tfootRow}>
                    <td>TOTAL A PAGAR</td>
                    <td className={styles.tdDarkR}>R$ {R(subFee + totalComm)}</td>
                  </tr>
                </tfoot>
              </table>
              <p className={styles.billStatus}>
                {billing?.status === 'paid' ? 'Fatura paga' : 'Em aberto'}
              </p>
            </div>

            <div className={styles.card}>
              <p className={styles.cardTitle}>RESUMO DO PERÍODO</p>
              <div className={styles.summaryGrid}>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>{revenue.length}</span>
                  <span className={styles.summaryKey}>Cupons usados</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>{scans}</span>
                  <span className={styles.summaryKey}>Scans de QR</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>{convRate}%</span>
                  <span className={styles.summaryKey}>Taxa de conversão</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>{ruptPending.length}</span>
                  <span className={styles.summaryKey}>Rupturas abertas</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>{pct(totalDiscounts, totalSales + totalDiscounts)}%</span>
                  <span className={styles.summaryKey}>Desconto médio</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryVal}>R$&nbsp;{R(totalSales / (revenue.length || 1))}</span>
                  <span className={styles.summaryKey}>Ticket médio</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent sales */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.cardTitle}>ÚLTIMAS VENDAS CONFIRMADAS</p>
              <span className={styles.cardSub}>{revenue.length} no período</span>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Produto</th>
                    <th className={styles.thC}>Corredor</th>
                    <th className={styles.thC}>Caixa</th>
                    <th className={styles.th}>Data / Hora</th>
                    <th className={styles.thR}>Desconto</th>
                    <th className={styles.thR}>Valor pago</th>
                  </tr>
                </thead>
                <tbody>
                  {revenue.slice(0, 15).map((r, i) => (
                    <tr key={i} className={styles.tr}>
                      <td className={styles.td}>{r.product_name}</td>
                      <td className={styles.tdC}>{r.corredor}</td>
                      <td className={styles.tdC}>{r.validated_by || 'N/A'}</td>
                      <td className={styles.tdMuted}>
                        {new Date(r.created_at).toLocaleString('pt-BR', {
                          day: '2-digit', month: '2-digit',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className={styles.tdR}>
                        -{pct(r.discount_given, r.price_original)}%
                      </td>
                      <td className={styles.tdRBold}>R$&nbsp;{R(r.price_paid)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </>)}
      </main>
    </div>
  )
}
