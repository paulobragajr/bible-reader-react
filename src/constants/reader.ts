import type { HighlightColor, ReaderSettings, ReadingLocation, ThemeMode } from '../types/bible'

export const STORAGE_KEYS = {
  settings: 'biblia_settings_v1',
  location: 'biblia_location_v1',
  translation: 'biblia_translation_v1',
  bookmarks: 'biblia_bookmarks_v1',
  highlights: 'biblia_highlights_v1',
} as const

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  fontSize: 19,
  lineHeight: 1.85,
  fontFamily: 'serif',
}

export const DEFAULT_LOCATION: ReadingLocation = {
  bookId: 19,
  chapter: 23,
}

export const DEFAULT_TRANSLATION = 'NVIPT' as const
export const DESKTOP_BREAKPOINT_PX = 1024
export const FONT_SIZE_MIN = 15
export const FONT_SIZE_MAX = 26
export const LINE_HEIGHT_MIN = 1.5
export const LINE_HEIGHT_MAX = 2.2
export const LINE_HEIGHT_STEP = 0.1
export const MIN_SEARCH_QUERY_LENGTH = 2
export const SEARCH_RESULT_LIMIT = 30
export const SEARCH_DEBOUNCE_MS = 320
export const SEARCH_FOCUS_DELAY_MS = 40
export const COPY_FEEDBACK_DURATION_MS = 1800

export const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeMode
  label: string
  swatchClass: string
}> = [
  { id: 'light', label: 'Claro', swatchClass: 'bg-[#faf9f5] border-[#d8d2c5]' },
  { id: 'sepia', label: 'Sépia', swatchClass: 'bg-[#f4ecd8] border-[#cdb992]' },
  { id: 'dark', label: 'Escuro', swatchClass: 'bg-[#1c1a17] border-[#3e3932]' },
]

export const HIGHLIGHT_SWATCHES: ReadonlyArray<{
  color: HighlightColor
  label: string
  swatchClass: string
}> = [
  { color: 'yellow', label: 'Amarelo', swatchClass: 'bg-[#f6d365]' },
  { color: 'green', label: 'Verde', swatchClass: 'bg-[#86c794]' },
  { color: 'blue', label: 'Azul', swatchClass: 'bg-[#86b3e0]' },
  { color: 'rose', label: 'Rosa', swatchClass: 'bg-[#e89a9a]' },
]
