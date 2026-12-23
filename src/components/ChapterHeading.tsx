export function ChapterHeading({ group, translationLabel, bookName, chapter }: { group: string; translationLabel: string; bookName: string; chapter: number }) {
  return (
    <div className="chapter-heading">
      <div className="reading-context"><span>{group}</span><span>{translationLabel}</span></div>
      <h1>{bookName} {chapter}</h1>
      <p>Um momento para ler, refletir e se conectar.</p>
    </div>
  )
}

