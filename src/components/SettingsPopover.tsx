import { Minus, Plus } from 'lucide-react'
import { FONT_SIZE_MAX, FONT_SIZE_MIN, LINE_HEIGHT_MAX, LINE_HEIGHT_MIN, LINE_HEIGHT_STEP, THEME_OPTIONS } from '../constants/reader'
import type { ReaderSettings } from '../types/bible'

interface SettingsPopoverProps {
  settings: ReaderSettings
  onSettingsChange: (patch: Partial<ReaderSettings>) => void
}

function ThemeSelector({ theme, onChange }: { theme: ReaderSettings['theme']; onChange: (theme: ReaderSettings['theme']) => void }) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-(--text-faint)">Tema</p>
      <div className="grid grid-cols-3 gap-2">
        {THEME_OPTIONS.map((option) => {
          const active = theme === option.id
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={`flex flex-col items-center gap-1.5 rounded-lg border py-2 text-xs font-medium text-(--text) transition-all ${active ? 'border-(--accent) bg-(--accent-soft)' : 'border-(--border) bg-transparent'}`}
            >
              <span className={`h-4 w-4 rounded-full border ${option.swatchClass}`} />
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FontFamilySelector({ fontFamily, onChange }: { fontFamily: ReaderSettings['fontFamily']; onChange: (fontFamily: ReaderSettings['fontFamily']) => void }) {
  const activeClass = 'bg-(--bg-elevated) text-(--text)'
  const inactiveClass = 'bg-transparent text-(--text-muted)'
  return (
    <div className="mb-4">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-(--text-faint)">Tipografia</p>
      <div className="grid grid-cols-2 rounded-lg bg-(--bg-subtle) p-1 text-xs font-medium">
        <button type="button" aria-pressed={fontFamily === 'serif'} onClick={() => onChange('serif')} className={`font-reading-serif rounded-md py-1.5 transition-all ${fontFamily === 'serif' ? activeClass : inactiveClass}`}>
          Serifada
        </button>
        <button type="button" aria-pressed={fontFamily === 'sans'} onClick={() => onChange('sans')} className={`rounded-md py-1.5 transition-all ${fontFamily === 'sans' ? activeClass : inactiveClass}`}>
          Sem serifa
        </button>
      </div>
    </div>
  )
}

function FontSizeControl({ fontSize, onChange }: { fontSize: number; onChange: (fontSize: number) => void }) {
  return (
    <div className="mb-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-faint)">Tamanho</span>
        <span className="text-xs font-medium text-(--text-muted)">{fontSize}px</span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(FONT_SIZE_MIN, fontSize - 1))} className="flex h-8 flex-1 items-center justify-center rounded-lg border border-(--border) text-(--text) transition-colors" aria-label="Diminuir fonte">
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => onChange(Math.min(FONT_SIZE_MAX, fontSize + 1))} className="flex h-8 flex-1 items-center justify-center rounded-lg border border-(--border) text-(--text) transition-colors" aria-label="Aumentar fonte">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

function LineHeightControl({ lineHeight, onChange }: { lineHeight: number; onChange: (lineHeight: number) => void }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-faint)">Espaçamento</span>
        <span className="text-xs font-medium text-(--text-muted)">{lineHeight.toFixed(1)}</span>
      </div>
      <input
        type="range"
        min={LINE_HEIGHT_MIN}
        max={LINE_HEIGHT_MAX}
        step={LINE_HEIGHT_STEP}
        value={lineHeight}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-(--accent)"
        aria-label="Espaçamento entre linhas"
      />
    </div>
  )
}

export function SettingsPopover({ settings, onSettingsChange }: SettingsPopoverProps) {
  return (
    <div className="absolute right-0 mt-2 w-64 rounded-xl border border-(--border) bg-(--bg-elevated) p-4 shadow-lg" role="region" aria-label="Opções de aparência e leitura">
      <ThemeSelector theme={settings.theme} onChange={(theme) => onSettingsChange({ theme })} />
      <FontFamilySelector fontFamily={settings.fontFamily} onChange={(fontFamily) => onSettingsChange({ fontFamily })} />
      <FontSizeControl fontSize={settings.fontSize} onChange={(fontSize) => onSettingsChange({ fontSize })} />
      <LineHeightControl lineHeight={settings.lineHeight} onChange={(lineHeight) => onSettingsChange({ lineHeight })} />
    </div>
  )
}
