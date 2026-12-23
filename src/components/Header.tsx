import { useEffect, useRef, useState } from 'react'
import { Bookmark, BookOpen, ChevronDown, Moon, Search, Sun, Type } from 'lucide-react'
import { TRANSLATIONS } from '../data/books'
import type { Book, ReaderSettings, TranslationId } from '../types/bible'
import { SettingsPopover } from './SettingsPopover'

interface HeaderProps {
  book: Book
  chapter: number
  translation: TranslationId
  onTranslationChange: (translation: TranslationId) => void
  settings: ReaderSettings
  onSettingsChange: (patch: Partial<ReaderSettings>) => void
  booksOpen?: boolean
  onToggleSidebar: () => void
  onOpenSearch: () => void
  onOpenBookmarks: () => void
  savedCount: number
}

function HeaderActions(props: HeaderProps & { settingsOpen: boolean; popoverRef: React.RefObject<HTMLDivElement | null>; onToggleSettings: () => void }) {
  return (
    <div className="header-actions flex items-center gap-1.5 sm:gap-2">
      <div className="relative flex h-8 items-center gap-1 rounded-lg border border-(--border) bg-(--bg-subtle) px-2 text-xs font-semibold focus-within:ring-2 focus-within:ring-(--accent)">
        <span aria-hidden="true">{TRANSLATIONS.find((item) => item.id === props.translation)?.label}</span>
        <ChevronDown size={14} />
        <select value={props.translation} onChange={(event) => props.onTranslationChange(event.target.value as TranslationId)} aria-label="Selecionar tradução" className="absolute inset-0 w-full cursor-pointer opacity-0">
          {TRANSLATIONS.map((item) => (<option key={item.id} value={item.id}>{item.label} — {item.name}{item.id === 'TB' ? ' (local)' : ''}</option>))}
        </select>
      </div>
      <button type="button" onClick={props.onOpenBookmarks} className="relative flex h-9 w-9 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:opacity-80" title="Favoritos e destaques" aria-label="Favoritos e destaques">
        <Bookmark className="h-[18px] w-[18px]" />
        {props.savedCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-(--accent)" aria-hidden="true" />}
      </button>
      <button type="button" aria-label={props.settings.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'} onClick={() => props.onSettingsChange({ theme: props.settings.theme === 'dark' ? 'light' : 'dark' })} className="flex items-center justify-center rounded-full text-(--accent)">
        {props.settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <div className="relative" ref={props.popoverRef}>
        <button type="button" onClick={props.onToggleSettings} aria-expanded={props.settingsOpen} className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:opacity-80 ${props.settingsOpen ? 'bg-(--accent-soft) text-(--accent)' : 'bg-transparent text-(--text-muted)'}`} title="Aparência e leitura" aria-label="Configurações de leitura">
          <Type className="h-[18px] w-[18px]" />
        </button>
        {props.settingsOpen && <SettingsPopover settings={props.settings} onSettingsChange={props.onSettingsChange} />}
      </div>
    </div>
  )
}

export function Header(props: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!settingsOpen) return
    function handleOutsideClick(event: MouseEvent): void {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) setSettingsOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [settingsOpen])
  return (
    <header className="app-header sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-(--border) bg-(--bg) px-3 sm:px-5">
      <div className="header-leading flex min-w-0 items-center gap-2">
        <div className="wordmark" aria-label="Palavra — sua Bíblia, por perto">
          <span className="wordmark-icon"><BookOpen size={22} strokeWidth={1.6} /></span>
          <div><strong>palavra<span className="text-(--accent)">.</span></strong><small>Sua Bíblia, por perto.</small></div>
        </div>
      <button type="button" onClick={props.onOpenSearch} className="header-search flex h-9 items-center gap-2 rounded-lg bg-(--bg-subtle) px-2.5 text-xs font-medium text-(--text-muted) transition-colors hover:opacity-85" title="Buscar (⌘K / Ctrl+K)" aria-label="Buscar na Bíblia">
        <Search className="h-4 w-4" /><span className="hidden md:inline">Buscar na Bíblia</span><kbd className="hidden rounded border border-(--border) px-1 py-0.5 text-[10px] font-medium text-(--text-faint) md:inline">⌘K</kbd>
      </button>
        <button type="button" onClick={props.onToggleSidebar} aria-label="Abrir navegação de livros" aria-haspopup="dialog" aria-expanded={props.booksOpen ?? false} aria-controls="bible-books" className="book-trigger flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:opacity-80" title="Trocar livro ou capítulo">
          <BookOpen className="h-4 w-4 shrink-0 text-(--accent)" />
          <span className="truncate text-sm font-semibold tracking-tight text-(--text) sm:text-[15px]">{props.book.name} {props.chapter}</span><ChevronDown size={14} className="shrink-0 text-(--text-muted)" />
        </button>
      </div>
      <HeaderActions
        {...props}
        settingsOpen={settingsOpen}
        popoverRef={popoverRef}
        onToggleSettings={() => setSettingsOpen((previous) => !previous)}
      />
    </header>
  )
}
