import { Volume2 } from 'lucide-react'
import { useRef } from 'react'
import { useChapterSpeech } from '../hooks/useChapterSpeech'
import type { ChapterData } from '../types/bible'
import { AudioPlayer } from './AudioPlayer'

const BUTTON_STYLE = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-(--border) px-4 text-sm text-(--accent) hover:bg-(--accent-soft) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)'

export function ChapterAudio({ data, bookName, onVerseChange }: { data: ChapterData; bookName: string; onVerseChange?: (verse: number | null) => void }) {
  const startRef = useRef<HTMLButtonElement>(null)
  const audio = useChapterSpeech([`${bookName}, capítulo ${data.chapter}.`, ...data.verses.map((verse) => verse.text)], (index) => onVerseChange?.(index === null ? null : data.verses[index - 1]?.verse ?? null))
  const active = audio.status === 'speaking' || audio.status === 'paused'
  const verse = audio.paragraphIndex === null ? null : data.verses[audio.paragraphIndex - 1]?.verse
  const reference = `${bookName} ${data.chapter}${verse ? `:${verse}` : ''}`
  if (!audio.supported) return <p className="mb-6 text-xs text-(--text-muted)">Leitura em voz alta indisponível neste navegador.</p>
  return (
    <section aria-label="Leitura em voz alta">
      <div hidden={active} className="mb-7">
        <button ref={startRef} type="button" onClick={audio.toggle} className={BUTTON_STYLE}><Volume2 size={16} aria-hidden="true" />{audio.status === 'error' ? 'Tentar ouvir novamente' : 'Ouvir capítulo'}</button>
        {audio.status === 'error' && <p role="status" className="mt-2 text-xs text-(--text-muted)">Não foi possível reproduzir a leitura. Tente novamente.</p>}
      </div>
      {active && <AudioPlayer audio={audio} reference={reference} returnFocusRef={startRef} />}
    </section>
  )
}
