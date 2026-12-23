import { DEFAULT_AUDIO_OPTIONS } from '../constants/audio'
import type { SpeechOptions, SpeechProgressListener, SpeechStatus } from '../types/bible'
import { createSpeechUtterance } from './speechUtterance'

export function supportsSpeech(): boolean {
  return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined'
}

export class ChapterSpeech {
  private options: SpeechOptions = DEFAULT_AUDIO_OPTIONS
  private utterance: SpeechSynthesisUtterance | null = null
  private paragraphs: string[] = []
  private index = 0
  private status: SpeechStatus = 'idle'
  private onChange: (status: SpeechStatus) => void
  private onProgress?: SpeechProgressListener

  constructor(onChange: (status: SpeechStatus) => void, onProgress?: SpeechProgressListener) {
    this.onChange = onChange
    this.onProgress = onProgress
  }

  configure(options: SpeechOptions): void { this.options = options }

  toggle(paragraphs: string[]): void {
    if (!supportsSpeech() || !paragraphs.length) return
    try {
      if (this.status === 'speaking') {
        window.speechSynthesis.pause()
        this.update('paused')
        return
      }
      if (this.status === 'paused') {
        window.speechSynthesis.resume()
        this.update('speaking')
        return
      }
      this.paragraphs = paragraphs
      this.index = 0
      if (window.speechSynthesis.paused) window.speechSynthesis.resume()
      this.update('speaking')
      this.speakNext()
    } catch {
      this.fail()
    }
  }

  stop(): void {
    const wasActive = this.utterance !== null
    if (this.utterance) {
      this.utterance.onstart = null
      this.utterance.onend = null
      this.utterance.onerror = null
    }
    this.utterance = null
    this.paragraphs = []
    if (wasActive) window.speechSynthesis.cancel()
    this.update('idle')
  }

  private update(status: SpeechStatus): void {
    this.status = status
    if (status === 'idle' || status === 'error') this.onProgress?.(null)
    this.onChange(status)
  }

  private fail(): void {
    this.stop()
    this.update('error')
  }

  private speakNext(): void {
    const text = this.paragraphs[this.index]
    if (!text) {
      this.utterance = null
      this.update('idle')
      return
    }
    try {
      const utterance = createSpeechUtterance(text, this.options)
      utterance.onstart = () => {
        if (this.utterance === utterance) this.onProgress?.(this.index)
      }
      utterance.onend = () => {
        if (this.utterance !== utterance) return
        this.index += 1
        this.speakNext()
      }
      utterance.onerror = () => {
        if (this.utterance === utterance) this.fail()
      }
      this.utterance = utterance
      window.speechSynthesis.speak(utterance)
    } catch {
      this.fail()
    }
  }
}
