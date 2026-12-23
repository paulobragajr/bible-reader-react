import { RefreshCw, WifiOff } from 'lucide-react'

const SKELETON_FIRST_WIDTHS = ['w-[96%]', 'w-[88%]', 'w-[92%]'] as const
const SKELETON_SECOND_WIDTHS = ['w-[64%]', 'w-[76%]'] as const
const SKELETON_ROW_COUNT = 8

export function OfflineNotice() {
  return (
    <div role="status" aria-live="polite" className="mb-6 flex items-center gap-2.5 rounded-xl border border-(--border) bg-(--accent-soft) px-4 py-2.5 text-xs text-(--text-muted)">
      <WifiOff className="h-4 w-4 shrink-0 text-(--accent)" />
      <span>Tradução Brasileira disponível localmente.</span>
    </div>
  )
}

export function ReaderSkeleton() {
  const rows = Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => index)
  return (
    <div className="animate-pulse space-y-4" role="status" aria-live="polite" aria-busy="true" aria-label="Carregando capítulo">
      {rows.map((rowIndex) => {
        const firstWidth = SKELETON_FIRST_WIDTHS[rowIndex % SKELETON_FIRST_WIDTHS.length]
        const secondWidth = SKELETON_SECOND_WIDTHS[rowIndex % SKELETON_SECOND_WIDTHS.length]
        return (
          <div key={rowIndex} className="space-y-2">
            <div className={`h-4 rounded bg-(--bg-subtle) ${firstWidth}`} />
            <div className={`h-4 rounded bg-(--bg-subtle) ${secondWidth}`} />
          </div>
        )
      })}
    </div>
  )
}

export function ReaderError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-(--border) bg-(--bg-elevated) p-8 text-center">
      <p className="text-sm text-(--text-muted)">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-(--accent) px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90">
        <RefreshCw className="h-4 w-4" />
        Tentar novamente
      </button>
    </div>
  )
}
