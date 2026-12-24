import { matchRanges } from '@/lib/note-search'

export function Highlight({ text, term }: { text: string; term: string }) {
  const parts = []
  let from = 0
  for (const { start, end } of matchRanges(text, term)) {
    parts.push(text.slice(from, start), <mark key={start}>{text.slice(start, end)}</mark>)
    from = end
  }
  return <>{parts}{text.slice(from)}</>
}
