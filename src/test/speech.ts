import { vi } from 'vitest'

export function mockSpeech(languages: string[] = ['en-US', 'pt-PT', 'pt-BR']) {
  const utterances: SpeechSynthesisUtterance[] = []
  const events = new EventTarget()
  const synthesis = {
    speak: vi.fn((utterance: SpeechSynthesisUtterance) => { utterances.push(utterance) }),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    paused: false,
    getVoices: vi.fn(() => languages.map((lang) => ({ lang, name: `Voz ${lang}`, voiceURI: lang }) as SpeechSynthesisVoice)),
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
  }
  vi.stubGlobal('speechSynthesis', synthesis)
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    text: string
    constructor(text: string) { this.text = text }
  })
  return { synthesis, utterances }
}

export function finishSpeech(utterance: SpeechSynthesisUtterance): void {
  utterance.onend?.call(utterance, new Event('end') as SpeechSynthesisEvent)
}

export function startSpeech(utterance: SpeechSynthesisUtterance): void {
  utterance.onstart?.call(utterance, new Event('start') as SpeechSynthesisEvent)
}

export function failSpeech(utterance: SpeechSynthesisUtterance): void {
  utterance.onerror?.call(utterance, new Event('error') as SpeechSynthesisErrorEvent)
}
