import { useEffect, useState } from 'react'
import { ChapterSpeech, supportsSpeech } from '../services/chapterSpeech'
import { AUDIO_STORAGE_KEY, DEFAULT_AUDIO_OPTIONS } from '../constants/audio'
import type { SpeechOptions, SpeechProgressListener, SpeechStatus } from '../types/bible'
import { useLocalStorage } from './useLocalStorage'
import { useSpeechVoices } from './useSpeechVoices'

export function useChapterSpeech(paragraphs: string[], onProgress?: SpeechProgressListener) {
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [paragraphIndex, setParagraphIndex] = useState<number | null>(null)
  const [options, setOptions] = useLocalStorage<SpeechOptions>(AUDIO_STORAGE_KEY, DEFAULT_AUDIO_OPTIONS)
  const voices = useSpeechVoices()
  const [playback] = useState(() => new ChapterSpeech(setStatus, (index) => { setParagraphIndex(index); onProgress?.(index) }))
  useEffect(() => playback.configure(options), [playback, options])
  useEffect(() => () => playback.stop(), [playback])
  return {
    status,
    paragraphIndex,
    options,
    setOptions,
    voices,
    supported: supportsSpeech(),
    toggle: () => playback.toggle(paragraphs),
    stop: () => playback.stop(),
  }
}
