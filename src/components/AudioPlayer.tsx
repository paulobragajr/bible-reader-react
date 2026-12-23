import { Pause, Play, Settings2, X } from 'lucide-react'
import { useId, type RefObject } from 'react'
import { formatAudioRate, nextAudioRate } from '../constants/audio'
import { useAudioFocus } from '../hooks/useAudioFocus'
import { useAudioPopover } from '../hooks/useAudioPopover'
import type { useChapterSpeech } from '../hooks/useChapterSpeech'
import { AudioSettings } from './AudioSettings'

interface AudioPlayerProps {
  audio: ReturnType<typeof useChapterSpeech>
  reference: string
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

export function AudioPlayer({ audio, reference, returnFocusRef }: AudioPlayerProps) {
  const settings = useAudioPopover()
  const settingsId = useId()
  const playerRef = useAudioFocus(returnFocusRef)
  const paused = audio.status === 'paused'
  const Icon = paused ? Play : Pause
  return (
    <div ref={playerRef} className="audio-player" role="region" aria-label="Reprodutor de áudio">
      <div ref={settings.containerRef} className="relative">
        {settings.open && <AudioSettings id={settingsId} options={audio.options} voices={audio.voices} onChange={audio.setOptions} />}
        <div className="audio-player-controls" role="group" aria-label="Controles de áudio">
          <button type="button" onClick={audio.toggle} className="audio-control" aria-label={paused ? 'Continuar leitura' : 'Pausar leitura'}><Icon size={24} fill="currentColor" aria-hidden="true" /></button>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base" title={reference}>{reference}</span>
          <button type="button" className="audio-control audio-rate" aria-label={`Velocidade da leitura: ${formatAudioRate(audio.options.rate)}. Alterar velocidade`} onClick={() => audio.setOptions({ ...audio.options, rate: nextAudioRate(audio.options.rate) })}>{formatAudioRate(audio.options.rate)}</button>
          <button ref={settings.triggerRef} type="button" className="audio-control" onClick={settings.toggle} aria-label="Configurações de áudio" aria-expanded={settings.open} aria-controls={settings.open ? settingsId : undefined}><Settings2 size={21} aria-hidden="true" /></button>
          <button type="button" className="audio-control" onClick={audio.stop} aria-label="Parar leitura"><X size={23} aria-hidden="true" /></button>
        </div>
      </div>
      <span role="status" className="sr-only">{paused ? 'Leitura pausada.' : 'Lendo este capítulo em voz alta.'}</span>
    </div>
  )
}
