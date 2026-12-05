import { Volume2, VolumeX } from 'lucide-react'
import { meta } from '../../content/config'
import { useGame } from '../../game/state/store'
import { setSoundEnabled, sfx } from '../../audio/sound'

export function Hud() {
  const phase = useGame((s) => s.phase)
  const sound = useGame((s) => s.settings.sound)
  const tickets = useGame((s) => s.tickets)
  if (phase === 'boot') return null
  return (
    <div className="hud">
      <div className="hud-logo">
        <span className="dot online" />
        {meta.shortTitle}
      </div>
      <div className="hud-pill mono">
        chamados resolvidos: <b>{tickets}</b>
      </div>
      <div className="hud-actions">
        <button
          className="icon-btn"
          onClick={() => {
            const v = !sound
            useGame.getState().setSetting('sound', v)
            setSoundEnabled(v)
            if (v) sfx('powerup')
          }}
          aria-label={sound ? 'Desligar som' : 'Ligar som'}
        >
          {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </div>
    </div>
  )
}
