import type { SpeechOptions } from '../types/bible'

export const AUDIO_STORAGE_KEY = 'biblia_audio_v1'
export const DEFAULT_AUDIO_OPTIONS: SpeechOptions = { rate: 1, voiceURI: '' }
export const AUDIO_RATES = [0.75, 1, 1.25, 1.5, 2] as const
export const PORTUGUESE_LANGUAGE_PREFIX = 'pt'

export function formatAudioRate(rate: number): string {
  return `${rate.toLocaleString('pt-BR')}×`
}

export function nextAudioRate(rate: number): number {
  return AUDIO_RATES[(AUDIO_RATES.findIndex((value) => value === rate) + 1) % AUDIO_RATES.length]
}
