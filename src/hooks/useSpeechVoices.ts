import { useEffect, useState } from 'react'
import { PORTUGUESE_LANGUAGE_PREFIX } from '../constants/audio'
import { supportsSpeech } from '../services/chapterSpeech'

function getPortugueseVoices(): SpeechSynthesisVoice[] {
  if (!supportsSpeech()) return []
  return window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(PORTUGUESE_LANGUAGE_PREFIX))
}

export function useSpeechVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState(getPortugueseVoices)
  useEffect(() => {
    if (!supportsSpeech()) return
    const synthesis = window.speechSynthesis
    const updateVoices = () => setVoices(getPortugueseVoices())
    synthesis.addEventListener('voiceschanged', updateVoices)
    updateVoices()
    return () => synthesis.removeEventListener('voiceschanged', updateVoices)
  }, [])
  return voices
}
