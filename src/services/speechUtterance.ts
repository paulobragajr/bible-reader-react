import { DEFAULT_AUDIO_OPTIONS } from '../constants/audio'
import type { SpeechOptions } from '../types/bible'

const SPEECH_LANGUAGE = 'pt-BR'
const PORTUGUESE_LANGUAGE = 'pt'

export function createSpeechUtterance(text: string, options: SpeechOptions = DEFAULT_AUDIO_OPTIONS): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = SPEECH_LANGUAGE
  utterance.rate = options.rate
  const voices = window.speechSynthesis.getVoices()
  utterance.voice = voices.find((voice) => voice.voiceURI === options.voiceURI && options.voiceURI !== '')
    ?? voices.find((voice) => voice.lang.toLowerCase() === SPEECH_LANGUAGE.toLowerCase())
    ?? voices.find((voice) => voice.lang.toLowerCase().startsWith(PORTUGUESE_LANGUAGE)) ?? null
  return utterance
}
