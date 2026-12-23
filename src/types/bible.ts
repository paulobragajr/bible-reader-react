export type Testament = 'AT' | 'NT'

export type SpeechStatus = 'idle' | 'speaking' | 'paused' | 'error'

export type SpeechProgressListener = (paragraphIndex: number | null) => void

export interface SpeechOptions { rate: number; voiceURI: string }

export type ThemeMode = 'light' | 'sepia' | 'dark'

export type FontFamily = 'serif' | 'sans'

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'rose'

export interface Book {
  id: number
  name: string
  abbrev: string
  testament: Testament
  chapters: number
  group: string
}

export interface Verse {
  verse: number
  text: string
}

export type TranslationId = 'NVIPT' | 'ARA' | 'ARC' | 'NTLH'
  | 'AA' | 'ACF' | 'RC69' | 'A21' | 'VFL' | 'KJA' | 'BKJ' | 'NAA' | 'NBV' | 'NVI2011' | 'NVT' | 'OL' | 'TB'

export interface BibleBookData {
  abbrev: string
  chapters: string[][]
}

export interface Translation {
  id: TranslationId
  label: string
  name: string
}

export type DataSource = 'api' | 'local'

export interface ChapterData {
  translation: TranslationId
  bookId: number
  chapter: number
  verses: Verse[]
  source: DataSource
}

export interface HighlightItem {
  key: string
  bookId: number
  chapter: number
  verse: number
  color: HighlightColor
  text: string
  translation: TranslationId
  updatedAt: number
}

export interface BookmarkItem {
  key: string
  bookId: number
  chapter: number
  verse: number
  text: string
  translation: TranslationId
  createdAt: number
}

export interface ReaderSettings {
  theme: ThemeMode
  fontSize: number
  lineHeight: number
  fontFamily: FontFamily
}

export interface ReadingLocation {
  bookId: number
  chapter: number
  highlightVerse?: number
}

export interface SearchResult {
  bookId: number
  chapter: number
  verse: number
  text: string
}

export interface ParsedReference {
  bookId: number
  chapter: number
  verse?: number
}
