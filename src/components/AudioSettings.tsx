import { AUDIO_RATES, formatAudioRate } from '../constants/audio'
import type { SpeechOptions } from '../types/bible'

interface AudioSettingsProps {
  id: string
  options: SpeechOptions
  voices: SpeechSynthesisVoice[]
  onChange: (options: SpeechOptions) => void
}

export function AudioSettings({ id, options, voices, onChange }: AudioSettingsProps) {
  const voiceURI = voices.some((voice) => voice.voiceURI === options.voiceURI) ? options.voiceURI : ''
  return (
    <div id={id} role="region" aria-label="Opções de áudio" className="audio-settings">
      <h2 className="mb-4 text-sm font-semibold">Configurações de áudio</h2>
      <label className="mb-4 block text-xs">Voz de leitura
        <select value={voiceURI} onChange={(event) => onChange({ ...options, voiceURI: event.target.value })} className="audio-select mt-2">
          <option value="">Automática · Português</option>
          {voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
        </select>
      </label>
      <label className="block text-xs">Velocidade
        <select value={options.rate} onChange={(event) => onChange({ ...options, rate: Number(event.target.value) })} className="audio-select mt-2">
          {AUDIO_RATES.map((rate) => <option key={rate} value={rate}>{formatAudioRate(rate)}</option>)}
        </select>
      </label>
      <p className="mt-4 text-xs leading-relaxed text-(--player-muted)">Ajustes a partir do próximo versículo. As vozes disponíveis dependem do seu dispositivo.</p>
    </div>
  )
}
