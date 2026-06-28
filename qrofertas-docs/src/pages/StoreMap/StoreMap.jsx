import { useState } from 'react'
import styles from './StoreMap.module.css'

// ── Layout ────────────────────────────────────────────────────────────────────
// Corredores horizontais de circulação (gaps entre linhas de seções)
const H = [100, 210, 320, 396]  // y de cada corredor horizontal

// ── Dados ─────────────────────────────────────────────────────────────────────
const SECTIONS = [
  // Linha especialidades (topo)
  { id: 'padaria',    label: ['Padaria &', 'Confeitaria'],   x: 15,  y: 15,  w: 128, h: 77 },
  { id: 'acougue',    label: ['Açougue &', 'Peixaria'],      x: 158, y: 15,  w: 128, h: 77 },
  { id: 'frios',      label: ['Frios &', 'Laticínios'],      x: 301, y: 15,  w: 124, h: 77 },
  // Linha 1 (corr. 6-9)
  { id: 'cereais',    label: ['Cereais', '& Café'],          x: 15,  y: 107, w: 95,  h: 95 },
  { id: 'massas',     label: ['Massas', '& Grãos'],          x: 120, y: 107, w: 95,  h: 95 },
  { id: 'bebidas',    label: ['Bebidas'],                    x: 225, y: 107, w: 95,  h: 95 },
  { id: 'conservas',  label: ['Conservas', '& Molhos'],      x: 330, y: 107, w: 95,  h: 95 },
  // Linha 2 (corr. 1-4 dentro)
  { id: 'limpeza',    label: ['Limpeza', '& Casa'],          x: 15,  y: 217, w: 95,  h: 95 },
  { id: 'higiene',    label: ['Higiene', '& Beleza'],        x: 120, y: 217, w: 95,  h: 95 },
  { id: 'pet',        label: ['Pet', 'Shop'],                x: 225, y: 217, w: 95,  h: 95 },
  { id: 'bazar',      label: ['Bazar', '& Lar'],             x: 330, y: 217, w: 95,  h: 95 },
  // Hortifruti
  { id: 'hortifruti', label: ['Hortifruti & Frutas'],        x: 15,  y: 327, w: 410, h: 65 },
]

const CENTERS = {
  padaria:    [79,  53],
  acougue:    [222, 53],
  frios:      [363, 53],
  cereais:    [62,  154],
  massas:     [167, 154],
  bebidas:    [272, 154],
  conservas:  [377, 154],
  limpeza:    [62,  264],
  higiene:    [167, 264],
  pet:        [272, 264],
  bazar:      [377, 264],
  hortifruti: [220, 359],
}

// QR codes nos corredores — posições no mapa + info para o usuário
const CORREDORES = {
  1: { pos: [62,  320], hint: 'Limpeza / Cereais' },
  2: { pos: [167, 320], hint: 'Higiene / Massas' },
  3: { pos: [272, 320], hint: 'Bebidas / Pet' },
  4: { pos: [377, 320], hint: 'Conservas / Bazar' },
  5: { pos: [220, 396], hint: 'Hortifruti' },
  6: { pos: [62,  100], hint: 'Padaria / Cereais' },
  7: { pos: [222, 100], hint: 'Açougue' },
  8: { pos: [363, 100], hint: 'Frios' },
}

const PRODUCTS = {
  'pão': 'padaria', 'bolo': 'padaria', 'torta': 'padaria', 'croissant': 'padaria',
  'pão de forma': 'padaria', 'bisnaguinha': 'padaria', 'panetone': 'padaria',
  'carne': 'acougue', 'frango': 'acougue', 'peixe': 'acougue', 'picanha': 'acougue',
  'linguiça': 'acougue', 'salmão': 'acougue', 'costela': 'acougue', 'bacon': 'acougue',
  'leite': 'frios', 'queijo': 'frios', 'iogurte': 'frios', 'manteiga': 'frios',
  'requeijão': 'frios', 'creme de leite': 'frios', 'nata': 'frios',
  'aveia': 'cereais', 'granola': 'cereais', 'café': 'cereais', 'achocolatado': 'cereais',
  'nescau': 'cereais', 'sucrilhos': 'cereais', 'muesli': 'cereais',
  'arroz': 'massas', 'feijão': 'massas', 'macarrão': 'massas', 'farinha': 'massas',
  'lentilha': 'massas', 'milho': 'massas', 'quinoa': 'massas', 'grão de bico': 'massas',
  'refrigerante': 'bebidas', 'coca': 'bebidas', 'pepsi': 'bebidas', 'suco': 'bebidas',
  'água': 'bebidas', 'cerveja': 'bebidas', 'vinho': 'bebidas', 'energético': 'bebidas',
  'atum': 'conservas', 'sardinha': 'conservas', 'molho': 'conservas',
  'extrato': 'conservas', 'azeite': 'conservas', 'vinagre': 'conservas', 'azeitona': 'conservas',
  'detergente': 'limpeza', 'sabão': 'limpeza', 'desinfetante': 'limpeza',
  'amaciante': 'limpeza', 'esponja': 'limpeza', 'cloro': 'limpeza', 'pano': 'limpeza',
  'shampoo': 'higiene', 'sabonete': 'higiene', 'creme dental': 'higiene',
  'escova': 'higiene', 'desodorante': 'higiene', 'absorvente': 'higiene',
  'ração': 'pet', 'areia': 'pet', 'petisco': 'pet', 'coleira': 'pet',
  'tomate': 'hortifruti', 'banana': 'hortifruti', 'maçã': 'hortifruti',
  'alface': 'hortifruti', 'laranja': 'hortifruti', 'batata': 'hortifruti',
  'cebola': 'hortifruti', 'cenoura': 'hortifruti', 'abacate': 'hortifruti', 'morango': 'hortifruti',
}

const SUGGESTIONS = ['Arroz', 'Leite', 'Frango', 'Coca-Cola', 'Pão', 'Tomate', 'Shampoo', 'Atum']

// ── Roteamento ────────────────────────────────────────────────────────────────
// Corredores horizontais (vias de circulação entre seções)
// Corredores verticais: gaps entre colunas de seções (x=110-120, x=215-225, x=320-330)
const V = [115, 220, 325]  // centros dos corredores verticais entre colunas

function nearestH(y) {
  return H.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a)
}

function approachH(fromY, toY) {
  if (fromY <= toY) {
    const c = H.filter(h => h <= toY)
    return c.length ? c[c.length - 1] : H[0]
  }
  const c = H.filter(h => h >= toY)
  return c.length ? c[0] : H[H.length - 1]
}

// Corredor vertical mais próximo ao ponto médio entre dois pontos X
function bestV(fromX, toX) {
  const mid = (fromX + toX) / 2
  return V.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a)
}

function dedup(pts) {
  return pts.filter((p, i) => i === 0 || p[0] !== pts[i-1][0] || p[1] !== pts[i-1][1])
}

function route(from, to) {
  const [fx, fy] = from
  const [tx, ty] = to
  if (Math.abs(fx - tx) < 12 && Math.abs(fy - ty) < 12) return [[fx, fy], [tx, ty]]

  const fh = nearestH(fy)
  const th = approachH(fy, ty)
  const pts = [[fx, fy]]

  // Sobe/desce até o corredor horizontal mais próximo da origem
  if (Math.abs(fy - fh) > 8) pts.push([fx, fh])

  if (fh === th) {
    // Mesmo corredor horizontal → move direto
    const curX = pts[pts.length - 1][0]
    if (Math.abs(curX - tx) > 8) pts.push([tx, fh])
  } else {
    // Corredores horizontais diferentes → passa pelo corredor vertical (gap entre seções)
    const curX = pts[pts.length - 1][0]
    const vx   = bestV(curX, tx)
    if (Math.abs(curX - vx) > 8) pts.push([vx, fh])  // horizontal até o gap
    pts.push([vx, th])                                  // vertical pelo gap
    if (Math.abs(vx - tx) > 8) pts.push([tx, th])     // horizontal até destino
  }

  // Entra na seção/destino final
  const last = pts[pts.length - 1]
  if (Math.abs(last[0] - tx) > 8 || Math.abs(last[1] - ty) > 8) {
    pts.push([tx, ty])
  }

  return dedup(pts)
}

function toSVGPoints(pts) {
  return pts.map(([x, y]) => `${x},${y}`).join(' ')
}

function arrows(pts) {
  return pts.slice(0,-1).map((p, i) => ({
    mx: (p[0] + pts[i+1][0]) / 2,
    my: (p[1] + pts[i+1][1]) / 2,
    angle: Math.atan2(pts[i+1][1]-p[1], pts[i+1][0]-p[0]) * 180 / Math.PI,
  }))
}

function findSection(q) {
  const k = q.toLowerCase().trim()
  if (!k) return null
  if (PRODUCTS[k]) return PRODUCTS[k]
  const match = Object.keys(PRODUCTS).find(p => k.includes(p) || p.includes(k))
  return match ? PRODUCTS[match] : null
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function StoreMap({ corredor: corridorProp, destCorredor, onBack, onGoToCorridor }) {
  const [corridor, setCorridor] = useState(corridorProp ? parseInt(corridorProp) : null)
  const [query,    setQuery]    = useState('')
  const [destId,   setDestId]   = useState(null)
  const [notFound, setNF]       = useState(false)

  function search(val) {
    setQuery(val)
    if (!val.trim()) { setDestId(null); setNF(false); return }
    const s = findSection(val)
    setDestId(s || null)
    setNF(!s)
  }

  const corrInfo   = corridor ? CORREDORES[corridor] : null

  // Rota por corredor (vindo de Recommendations) ou por seção (busca de texto)
  const destCorr   = destCorredor ? CORREDORES[destCorredor] : null
  const destSec    = destId ? SECTIONS.find(s => s.id === destId) : null
  const routePts   = corrInfo && (destCorr || destId)
    ? route(corrInfo.pos, destCorr ? destCorr.pos : CENTERS[destId])
    : null
  const arrowPts   = routePts ? arrows(routePts) : []

  return (
    <div className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <button className={styles.back} onClick={onBack}>← Voltar</button>
        <span className={styles.title}>Mapa da Loja</span>
        <div />
      </div>

      {/* Status posição */}
      {corridor ? (
        <div className={styles.posBadge}>
          <span className={styles.posDot} />
          <span>Corredor <strong>{corridor}</strong>{corrInfo?.hint ? `: ${corrInfo.hint}` : ''}</span>
          <button className={styles.changeBtn} onClick={() => setCorridor(null)}>trocar</button>
        </div>
      ) : (
        <p className={styles.selectPrompt}>
          Toque em um corredor no mapa para indicar onde você está
        </p>
      )}

      {/* Dica de rota */}
      {corridor && !destId && !destCorredor && (
        <p className={styles.routeHint}>Toque em uma seção do mapa ou pesquise para ver o caminho</p>
      )}

      {/* Botão "Ver ofertas do corredor" quando corredor selecionado */}
      {corridor && onGoToCorridor && (
        <button
          className={styles.goToOffersBtn}
          onClick={() => onGoToCorridor(corridor)}
        >
          Ver ofertas do corredor {corridor} →
        </button>
      )}

      {/* Busca */}
      <div className={styles.searchRow}>
        <div className={styles.searchBox}>
          <span className={styles.icon}>🔍</span>
          <input
            className={styles.input}
            type="text"
            placeholder="Qual produto você procura?"
            value={query}
            onChange={e => search(e.target.value)}
            autoComplete="off"
          />
          {query && <button className={styles.clear} onClick={() => search('')}>✕</button>}
        </div>
        {notFound && <p className={styles.notFound}>Não encontrado. Tente: "arroz", "leite", "frango"</p>}
        {(destSec || destCorr) && corrInfo && (
          <div className={styles.found}>
            {destCorr
              ? <>Corredor {destCorredor}: siga a linha azul</>
              : <>Vá para <strong>{destSec.label.join(' ')}</strong>: siga a linha azul</>
            }
          </div>
        )}
        {destSec && !corrInfo && !destCorr && (
          <div className={styles.foundNoPos}>
            Destino: <strong>{destSec.label.join(' ')}</strong>. Selecione seu corredor no mapa.
          </div>
        )}
      </div>

      {/* Sugestões */}
      {!query && (
        <div className={styles.chips}>
          {SUGGESTIONS.map(s => (
            <button key={s} className={styles.chip} onClick={() => search(s.toLowerCase())}>{s}</button>
          ))}
        </div>
      )}

      {/* Mapa SVG */}
      <div className={styles.mapWrap}>
        <svg viewBox="0 0 440 490" className={styles.map}>

          {/* Fundo total */}
          <rect width="440" height="490" fill="#e6e1d6" />

          {/* Piso da loja */}
          <rect x="10" y="10" width="420" height="470" rx="5"
            fill="#f7f4ef" stroke="#c4bdb5" strokeWidth="1.5" />

          {/* Corredores verticais entre seções (vias de circulação) */}
          {[115, 220, 325].map(x => (
            <rect key={x} x={x - 5} y={100} width={10} height={220}
              fill="#f0ede8" />
          ))}

          {/* Guias de corredor interno (tracejado nos centros dos corredores) */}
          {[62, 167, 272, 377].map(x => (
            <line key={x} x1={x} y1={107} x2={x} y2={312}
              stroke="#dedad3" strokeWidth="1" strokeDasharray="4 8" />
          ))}

          {/* Seções */}
          {SECTIONS.map(sec => {
            const active = destId === sec.id
            const cx = sec.x + sec.w / 2
            const cy = sec.y + sec.h / 2
            const lines = sec.label
            const wide = sec.w > 200
            return (
              <g key={sec.id}
                onClick={() => { setDestId(active ? null : sec.id); setNF(false); setQuery('') }}
                style={{ cursor: 'pointer' }}>
                <rect x={sec.x} y={sec.y} width={sec.w} height={sec.h} rx="3"
                  fill={active ? '#dbeafe' : '#ffffff'}
                  stroke={active ? '#2563eb' : '#c4bdb5'}
                  strokeWidth={active ? 2 : 1} />
                {lines.map((line, i) => (
                  <text key={i}
                    x={cx}
                    y={cy + (lines.length === 1 ? 0 : (i === 0 ? -7 : 7))}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={wide ? 13 : 10}
                    fontWeight="600"
                    fill={active ? '#1d4ed8' : '#1e293b'}
                    fontFamily="system-ui,sans-serif"
                    letterSpacing="0.3">
                    {line}
                  </text>
                ))}
              </g>
            )
          })}

          {/* Checkouts */}
          {[
            [108, 400, 80, 38, 'CAIXA 1'],
            [198, 400, 80, 38, 'CAIXA 2'],
            [288, 400, 80, 38, 'CAIXA 3'],
            [378, 400, 44, 38, 'CAIXA 4'],
          ].map(([x, y, w, h, lbl]) => (
            <g key={lbl}>
              <rect x={x} y={y} width={w} height={h} rx="2"
                fill="#edeae4" stroke="#c4bdb5" strokeWidth="1" />
              <text x={x+w/2} y={y+h/2} textAnchor="middle" dominantBaseline="middle"
                fontSize="9" fill="#78716c" fontFamily="system-ui,sans-serif"
                fontWeight="600" letterSpacing="0.8">{lbl}</text>
            </g>
          ))}

          {/* Setas de fluxo nos caixas */}
          <text x="88" y="419" textAnchor="middle" dominantBaseline="middle"
            fontSize="14" fill="#166534" fontFamily="system-ui,sans-serif">↑</text>

          {/* Entrada */}
          <rect x="18" y="446" width="188" height="28" rx="2"
            fill="#dcfce7" stroke="#86efac" strokeWidth="1" />
          <text x="112" y="460" textAnchor="middle" dominantBaseline="middle"
            fontSize="10" fill="#166534" fontFamily="system-ui,sans-serif"
            fontWeight="700" letterSpacing="2">
            ⇒ ENTRADA
          </text>

          {/* Saída */}
          <rect x="214" y="446" width="208" height="28" rx="2"
            fill="#fee2e2" stroke="#fca5a5" strokeWidth="1" />
          <text x="318" y="460" textAnchor="middle" dominantBaseline="middle"
            fontSize="10" fill="#991b1b" fontFamily="system-ui,sans-serif"
            fontWeight="700" letterSpacing="2">
            SAÍDA ⇒
          </text>

          {/* ── Rota ── */}
          {routePts && (
            <>
              {/* Glow */}
              <polyline points={toSVGPoints(routePts)} fill="none"
                stroke="#2563eb" strokeWidth="8" strokeOpacity="0.12"
                strokeLinecap="round" strokeLinejoin="round" />
              {/* Linha principal animada */}
              <polyline points={toSVGPoints(routePts)} fill="none"
                stroke="#2563eb" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray="10 6" className={styles.routeLine} />
              {/* Setas direcionais */}
              {arrowPts.map((a, i) => (
                <polygon key={i}
                  points="-7,-4 7,0 -7,4"
                  fill="#2563eb" opacity="0.85"
                  transform={`translate(${a.mx},${a.my}) rotate(${a.angle})`} />
              ))}
            </>
          )}

          {/* Marcador de destino por corredor */}
          {destCorr && (
            <g>
              <circle cx={destCorr.pos[0]} cy={destCorr.pos[1]}
                r="18" fill="#C8102E" opacity="0.15" className={styles.destPulse} />
              <circle cx={destCorr.pos[0]} cy={destCorr.pos[1]}
                r="11" fill="#C8102E" />
              <text x={destCorr.pos[0]} y={destCorr.pos[1]}
                textAnchor="middle" dominantBaseline="middle" fontSize="12">📍</text>
            </g>
          )}

          {/* Marcador de destino por seção */}
          {destId && CENTERS[destId] && (
            <g>
              <circle cx={CENTERS[destId][0]} cy={CENTERS[destId][1]}
                r="14" fill="#C8102E" opacity="0.15" className={styles.destPulse} />
              <circle cx={CENTERS[destId][0]} cy={CENTERS[destId][1]}
                r="9" fill="#C8102E" />
              <text x={CENTERS[destId][0]} y={CENTERS[destId][1]}
                textAnchor="middle" dominantBaseline="middle" fontSize="11">📍</text>
            </g>
          )}

          {/* Marcadores de corredor (QR points) */}
          {Object.entries(CORREDORES).map(([num, { pos }]) => {
            const n = parseInt(num)
            const isMe = corridor === n
            const [cx, cy] = pos
            return (
              <g key={num} onClick={() => setCorridor(isMe ? null : n)}
                style={{ cursor: 'pointer' }}>
                {/* Anel externo pulsante se ativo */}
                {isMe && (
                  <circle cx={cx} cy={cy} r="22"
                    fill="#2563eb" opacity="0.15" className={styles.youPulse} />
                )}
                {/* Círculo principal */}
                <circle cx={cx} cy={cy} r="14"
                  fill={isMe ? '#2563eb' : '#1e3a5f'}
                  stroke={isMe ? '#93c5fd' : '#f7f4ef'}
                  strokeWidth="2"
                  opacity={isMe ? 1 : 0.75} />
                {/* Label */}
                <text x={cx} y={cy}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={isMe ? 7.5 : 8}
                  fill="white"
                  fontFamily="system-ui,sans-serif"
                  fontWeight="800"
                  letterSpacing="0.2">
                  {isMe ? 'AQUI' : `C.${num}`}
                </text>
              </g>
            )
          })}

        </svg>
      </div>

      {/* Legenda */}
      <div className={styles.legend}>
        <div className={styles.li}>
          <div className={styles.ldot} style={{ background: '#1e3a5f' }} />
          <span>Corredor (toque)</span>
        </div>
        <div className={styles.li}>
          <div className={styles.lline} />
          <span>Caminho</span>
        </div>
        <div className={styles.li}>
          <div className={styles.ldot} style={{ background: '#16a34a' }} />
          <span>Destino</span>
        </div>
      </div>
    </div>
  )
}
