import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { people, solutions as S, support as T } from '../../content/config'
import { emit, waitScene } from '../../game/interactions/director'
import { useGame } from '../../game/state/store'
import { useUIValue } from '../../game/state/ui'
import { MilkMooPanel } from '../../components/ui/MilkMoo'
import { enter, tapButton } from './script'
import { sfx } from '../../audio/sound'
import { SPEED } from '../../utils/turbo'

const pad = (n: number) => String(n).padStart(4, '0')
type Closing = { num: number; mood: string; step: 'stamp' | 'rate' | 'done'; stars?: number; status?: string }
type Pol = { photo: string | null; sticker: string; caption: string; caption2: string; status: string; num: number }

export default function SupportOverlay() {
  const phase = useGame((s) => s.phase)
  const runId = useGame((s) => s.runId)
  const webgl = useGame((s) => s.webgl)
  const ticket = useUIValue<number | null>('ticket')
  const diag = useUIValue<string | null>('diag')
  const compliment = useUIValue<boolean>('compliment')
  const milk = useUIValue<boolean>('milkmoo')
  const nap = useUIValue<number | null>('nap')
  const btn = useUIValue<number | null>('btn')
  const closing = useUIValue<Closing | null>('closing')
  const manual = useUIValue<boolean>('manual')
  const spaceWait = useUIValue<boolean>('spaceWait')
  const newDay = useUIValue<boolean>('newDay')
  const flash = useUIValue<number>('camflash')
  const pol = useUIValue<Pol | null>('polaroid')
  const roomFx = useUIValue<{ name: string; sub: string; kind: string } | null>('roomFx')
  const doors = useUIValue<{ yes?: string; no?: string; active: boolean } | null>('doors')

  useEffect(() => {
    let dead = false
    waitScene(phase).then(() => {
      if (!dead) enter()
    })
    return () => void (dead = true)
  }, [phase, runId])

  return (
    <>
      <AnimatePresence>{ticket ? <TicketPanel key="t" num={ticket} /> : null}</AnimatePresence>
      <AnimatePresence>{diag ? <DiagPanel key="d" mood={diag} /> : null}</AnimatePresence>
      <AnimatePresence>{compliment ? <ComplimentPanel key="c" /> : null}</AnimatePresence>
      <AnimatePresence>{milk && <MilkMooPanel key="m" onClose={() => emit('milkmoo:close')} />}</AnimatePresence>

      <AnimatePresence>
        {typeof nap === 'number' && nap > 0 && (
          <motion.div key="nap" className="nap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <div className="zzz">
              <span>z</span>
              <span>z</span>
              <span>Z</span>
            </div>
            <div className="nap-count mono">{nap}</div>
            <p className="muted small">modo soneca ativo · não perturbe</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {typeof btn === 'number' && (
          <motion.div key="btn" className="stress" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
            <div className="mono small">
              {S.button.meter}: <b>{Math.round((btn / 8) * 100)}%</b>
            </div>
            <div className="bar big">
              <motion.div animate={{ width: `${(btn / 8) * 100}%` }} style={{ background: 'linear-gradient(90deg, var(--gold), var(--alert))' }} />
            </div>
            <div className="mono small muted">{btn > 0 ? S.button.hint : 'estresse zerado ✨'}</div>
            {!webgl && btn > 0 && (
              <button className="btn danger wide" onClick={tapButton}>
                APERTAR
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{manual ? <ManualPanel key="man" /> : null}</AnimatePresence>
      <AnimatePresence>
        {spaceWait && (
          <motion.div key="sw" className="space-wait" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="mono small">☄️ ATENDENTE FORA DA CENTRAL</div>
            <div className="small muted">foi buscar um dia novo no espaço · volta já</div>
            <div className="bar">
              <div className="fill-anim" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{newDay ? <NewDayCard key="nd" /> : null}</AnimatePresence>
      {flash ? <div key={flash} className="camflash" /> : null}
      <AnimatePresence>{pol ? <PolaroidPanel key="pol" {...pol} /> : null}</AnimatePresence>
      <AnimatePresence>
        {roomFx && (
          <motion.div key={roomFx.name} className={`room-fx ${roomFx.kind}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            <motion.div className="room-plate" initial={{ y: 30, scale: 0.9 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}>
              <div className="mono small">entrando em</div>
              <h2>{roomFx.name}</h2>
              <div className="small">{roomFx.sub}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {!webgl && doors?.active && (
        <div className="fallback-actions">
          {doors.yes && (
            <button className="btn primary" onClick={() => emit('door', 'yes')}>
              🚪 {doors.yes}
            </button>
          )}
          {doors.no && (
            <button className="btn danger" onClick={() => emit('door', 'no')}>
              🚪 {doors.no}
            </button>
          )}
        </div>
      )}
      <AnimatePresence>{closing && <ClosingCard key="close" {...closing} />}</AnimatePresence>
    </>
  )
}

/* ---------------------------------------------------------------------- */
function TicketPanel({ num }: { num: number }) {
  const [sent, setSent] = useState(false)
  return (
    <motion.div className="panel-wrap" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>
      <div className="os-window ticket">
        <div className="os-bar">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          {T.ticket.title} #{pad(num)}
        </div>
        <div className="os-body">
          <div className="ticket-meta mono small">
            <span>cliente: <b>{people.herName}</b></span>
            <span>prioridade: <b className="hot">máxima (sempre)</b></span>
          </div>
          <h3>{T.ticket.question}</h3>
          <div className="choices">
            {T.moods.map((m, i) => (
              <motion.button
                key={m.id}
                className="choice"
                disabled={sent}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                onClick={() => {
                  if (sent) return
                  setSent(true)
                  sfx('click')
                  emit('ticket:mood', m.id)
                }}
                data-testid={`mood-${m.id}`}
              >
                <span className="emo">{m.emoji}</span>
                {m.label}
              </motion.button>
            ))}
          </div>
          <p className="muted small hint">{T.ticket.hint}</p>
        </div>
      </div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
function DiagPanel({ mood }: { mood: string }) {
  const lines = T.diagnosis[mood] ?? T.diagnosis.meh
  const [shown, setShown] = useState(0)
  const reduced = useGame((s) => s.settings.reducedMotion)
  useEffect(() => {
    if (shown > lines.length) {
      const id = setTimeout(() => emit('diag:done'), 1700 / SPEED)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => {
      setShown((n) => n + 1)
      sfx(shown === lines.length ? 'success' : 'blip')
    }, (shown === 0 ? 400 : reduced ? 500 : 950) / SPEED)
    return () => clearTimeout(id)
  }, [shown, lines.length, reduced])
  return (
    <motion.div className="panel-wrap" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ scale: 1.2, opacity: 0 }}>
      <div className="os-window">
        <div className="os-bar">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          diagnostico.exe
        </div>
        <div className="os-body">
          <ul className="diag mono">
            {lines.slice(0, shown).map((l, i) => (
              <motion.li key={l} initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                <span className={i === 0 ? 'muted' : 'accent'}>&gt;</span> {l}
              </motion.li>
            ))}
          </ul>
          {shown <= lines.length ? (
            <div className="bar big">
              <div className="fill-anim" />
            </div>
          ) : (
            <motion.div className="verdict" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {T.diagnosisVerdict}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
const rnd = (a: string[], not?: string) => {
  let v = a[Math.floor(Math.random() * a.length)]
  if (v === not && a.length > 1) v = a[(a.indexOf(v) + 1) % a.length]
  return v
}

function ComplimentPanel() {
  const C = S.compliment
  const [res, setRes] = useState<[string, string, string] | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [reel, setReel] = useState<[string, string, string]>([C.a[0], C.b[0], C.c[0]])
  const timer = useRef(0)

  const spin = () => {
    if (spinning) return
    sfx('click')
    setSpinning(true)
    const final: [string, string, string] = [rnd(C.a, res?.[0]), rnd(C.b, res?.[1]), rnd(C.c, res?.[2])]
    let t = 0
    const tick = () => {
      t++
      setReel([t < 10 ? rnd(C.a) : final[0], t < 16 ? rnd(C.b) : final[1], t < 22 ? rnd(C.c) : final[2]])
      sfx('blip', { rate: 1 + (t % 4) * 0.15, volume: 0.25 })
      if (t < 22) timer.current = window.setTimeout(tick, 70 + t * 4)
      else {
        setSpinning(false)
        setRes(final)
        sfx('sparkle')
      }
    }
    tick()
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="card generator" initial={{ scale: 0.7, rotate: -3 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
        <div className="title-kicker">{C.title}</div>
        <div className={`reels ${spinning ? 'spinning' : ''} ${res && !spinning ? 'won' : ''}`}>
          <div className="reel mono small">{reel[0]}</div>
          <div className="reel big">{reel[1]}</div>
          <div className="reel">{reel[2]}</div>
        </div>
        <div className="row">
          <button className={`btn ${res ? 'ghost' : 'primary big pulse'}`} onClick={spin} disabled={spinning} data-testid="spin">
            {res ? C.again : C.spin}
          </button>
          {res && !spinning && (
            <motion.button className="btn primary" initial={{ scale: 0 }} animate={{ scale: 1 }} onClick={() => (sfx('success'), emit('compliment:done'))} data-testid="spin-done">
              {C.done}
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
function ClosingCard({ num, mood, step, stars, status }: Closing) {
  const m = T.moods.find((x) => x.id === mood)
  const [hover, setHover] = useState(0)
  const [chosen, setChosen] = useState(0)
  const shown = stars ?? (chosen || hover)
  return (
    <motion.div className="panel-wrap" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
      <div className="receipt">
        <div className="receipt-head mono">
          <span>{T.closing.title}</span>
          <span>#{pad(num)}</span>
        </div>
        <div className="receipt-row mono small">
          <span>cliente</span>
          <b>{people.herName}</b>
        </div>
        <div className="receipt-row mono small">
          <span>problema</span>
          <b>
            {m?.emoji} {m?.label}
          </b>
        </div>
        <div className="receipt-row mono small">
          <span>tempo de espera</span>
          <b>0 min (fila vazia)</b>
        </div>
        <div className="receipt-row mono small">
          <span>custo</span>
          <b>R$ 0,00</b>
        </div>
        <motion.div className="big-stamp" initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}>
          {(status ?? 'resolvido').toUpperCase()}
        </motion.div>
        {step !== 'stamp' && (
          <motion.div className="rate" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mono small">{T.rating.title}</div>
            <div className="stars" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className={n <= shown ? 'on' : ''}
                  disabled={step === 'done' || !!chosen}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => {
                    setChosen(n)
                    emit('rate', n)
                  }}
                  aria-label={`${n} estrelas`}
                  data-testid={`star-${n}`}
                >
                  ★
                </button>
              ))}
            </div>
          </motion.div>
        )}
        {step === 'done' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <p className="small">{T.closing.line}</p>
            <button className="btn primary wide" onClick={() => (sfx('open'), emit('again'))} data-testid="again">
              {T.closing.again}
            </button>
            <p className="footer mono">{T.closing.footer(people.myName)}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
function ManualPanel() {
  const M = T.manual
  const [page, setPage] = useState(0)
  const last = page >= M.pages.length - 1
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="manual" initial={{ scale: 0.6, rotate: 6 }} animate={{ scale: 1, rotate: -1 }} transition={{ type: 'spring', stiffness: 240, damping: 15 }}>
        <div className="manual-spine" />
        <div className="manual-head mono">{M.title}</div>
        <AnimatePresence mode="wait">
          <motion.div key={page} className={`manual-page ${last ? 'missing' : ''}`} initial={{ rotateY: -80, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 80, opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="page-num mono">pág. {last ? 404 : [1, 120, 777, 2031][page] ?? page}</div>
            <p className="serif">{M.pages[page]}</p>
          </motion.div>
        </AnimatePresence>
        <div className="row">
          {!last ? (
            <button className="btn primary" onClick={() => (sfx('whoosh', { rate: 1.6 }), setPage(page + 1))} data-testid="manual-next">
              virar página →
            </button>
          ) : (
            <button className="btn primary" onClick={() => (sfx('close'), emit('manual:close'))} data-testid="manual-close">
              {M.close}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
function NewDayCard() {
  const C = T.space.card
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="card newday" initial={{ scale: 0.3, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}>
        <div className="rarity">★ {C.kicker} ★</div>
        <div className="big-star">⭐</div>
        <h2>{C.title}</h2>
        <ul className="newday-list">
          {C.lines.map((l, i) => (
            <motion.li key={l} className={l.startsWith('✗') ? 'bad' : ''} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 + i * 0.25 }}>
              {l}
            </motion.li>
          ))}
        </ul>
        <motion.button className="btn primary wide pulse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} onClick={() => emit('newDay:ok')} data-testid="newday-ok">
          {C.cta}
        </motion.button>
      </motion.div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------- */
function composePolaroid({ photo, sticker, caption, caption2 }: Pol): Promise<string> {
  return new Promise((resolve) => {
    const W = 600, H = 740
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fdfbf6'
    ctx.fillRect(0, 0, W, H)
    const finish = () => {
      ctx.save()
      ctx.translate(500, 500)
      ctx.rotate(0.25)
      ctx.font = '110px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(sticker, 0, 0)
      ctx.restore()
      ctx.fillStyle = '#2a2350'
      ctx.textAlign = 'center'
      ctx.font = 'italic 600 30px "Fraunces Variable", Georgia, serif'
      ctx.fillText(caption, W / 2, 628)
      ctx.font = '500 19px "JetBrains Mono Variable", Consolas, monospace'
      ctx.fillStyle = '#7a7399'
      ctx.fillText(caption2, W / 2, 668)
      resolve(c.toDataURL('image/png'))
    }
    const x = 30, y = 30, s = 540
    if (!photo) {
      const g = ctx.createLinearGradient(0, y, 0, y + s)
      g.addColorStop(0, '#2a1f5c')
      g.addColorStop(1, '#0b0918')
      ctx.fillStyle = g
      ctx.fillRect(x, y, s, s)
      return finish()
    }
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, x, y, s, s)
      const v = ctx.createRadialGradient(x + s / 2, y + s / 2, s * 0.35, x + s / 2, y + s / 2, s * 0.75)
      v.addColorStop(0, 'rgba(255,220,180,0)')
      v.addColorStop(1, 'rgba(60,30,20,.28)')
      ctx.fillStyle = v
      ctx.fillRect(x, y, s, s)
      finish()
    }
    img.onerror = () => finish()
    img.src = photo
  })
}

function PolaroidPanel(p: Pol) {
  const P = T.polaroid
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    composePolaroid(p).then(setUrl)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="polaroid-wrap">
        <div className="title-kicker">{P.title}</div>
        <div className="printer">
          <div className="printer-slot" />
          {url && (
            <motion.img
              className="polaroid"
              src={url}
              alt="Polaroid do atendimento"
              initial={{ y: '-100%', rotate: 0 }}
              animate={{ y: 0, rotate: -3 }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
              data-testid="polaroid-img"
            />
          )}
        </div>
        {url && (
          <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
            <a className="btn ghost" href={url} download={`polaroid-r404-${pad(p.num)}.png`} onClick={() => sfx('click')} data-testid="polaroid-download">
              {P.download}
            </a>
            <button className="btn primary" onClick={() => (sfx('click'), emit('polaroid:close'))} data-testid="polaroid-close">
              {P.cont}
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
