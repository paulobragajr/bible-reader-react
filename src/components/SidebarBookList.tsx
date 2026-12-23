import { Search, X } from 'lucide-react'
import type { Book, Testament } from '../types/bible'

interface SidebarBookListProps {
  query: string
  testament: Testament
  currentBookId: number
  groupedBooks: Array<[string, Book[]]>
  onQueryChange: (query: string) => void
  onTestamentChange: (testament: Testament) => void
  onSelectBook: (book: Book) => void
}

function SidebarFilters({ query, testament, onQueryChange, onTestamentChange }: Pick<SidebarBookListProps, 'query' | 'testament' | 'onQueryChange' | 'onTestamentChange'>) {
  const testaments: Testament[] = ['AT', 'NT']
  return (
    <div className="space-y-3 border-b border-(--border) p-3">
      <div className="flex items-center gap-2 rounded-lg border border-(--border) bg-(--bg) px-2.5 py-1.5">
        <Search className="h-3.5 w-3.5 shrink-0 text-(--text-faint)" />
        <input type="text" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Filtrar livro..." className="w-full bg-transparent text-sm text-(--text) outline-none placeholder:opacity-60" aria-label="Filtrar livro" />
        {query && (
          <button type="button" onClick={() => onQueryChange('')} className="text-(--text-faint)" aria-label="Limpar filtro">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {!query && (
        <div className="grid grid-cols-2 rounded-lg bg-(--bg-subtle) p-1 text-xs font-medium">
          {testaments.map((item) => {
            const active = testament === item
            return (
              <button key={item} type="button" aria-pressed={active} onClick={() => onTestamentChange(item)} className={`rounded-md py-1.5 transition-all ${active ? 'bg-(--bg-elevated) text-(--text) shadow-xs' : 'bg-transparent text-(--text-muted)'}`}>
                {item === 'AT' ? 'Antigo Test.' : 'Novo Test.'}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function SidebarBookList(props: SidebarBookListProps) {
  return (
    <>
      <SidebarFilters query={props.query} testament={props.testament} onQueryChange={props.onQueryChange} onTestamentChange={props.onTestamentChange} />
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {props.groupedBooks.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-(--text-muted)">Nenhum livro encontrado.</p>
        ) : (
          props.groupedBooks.map(([group, books]) => (
            <div key={group} className="mb-4 last:mb-0">
              <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-(--text-faint)">{group}</p>
              <div className="space-y-0.5">
                {books.map((book) => {
                  const isCurrent = book.id === props.currentBookId
                  return (
                    <button key={book.id} type="button" onClick={() => props.onSelectBook(book)} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${isCurrent ? 'bg-(--accent-soft) font-semibold text-(--accent)' : 'bg-transparent font-normal text-(--text)'}`}>
                      <span>{book.name}</span>
                      <span className="text-xs text-(--text-faint)">{book.abbrev}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
