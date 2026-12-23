const STRONG_TAG_PATTERN = /<S>.*?<\/S>/gi
const SUP_TAG_PATTERN = /<sup>.*?<\/sup>/gi
const LINE_BREAK_PATTERN = /<br\s*\/?>/gi
const HTML_TAG_PATTERN = /<[^>]+>/g
const NBSP_ENTITY_PATTERN = /&nbsp;/gi
const AMP_ENTITY_PATTERN = /&amp;/gi
const QUOT_ENTITY_PATTERN = /&quot;/gi
const APOS_ENTITY_PATTERN = /&#39;/gi
const MULTISPACE_PATTERN = /\s+/g

export function sanitizeVerseText(raw: string): string {
  return raw
    .replace(STRONG_TAG_PATTERN, '')
    .replace(SUP_TAG_PATTERN, '')
    .replace(LINE_BREAK_PATTERN, ' ')
    .replace(HTML_TAG_PATTERN, '')
    .replace(NBSP_ENTITY_PATTERN, ' ')
    .replace(AMP_ENTITY_PATTERN, '&')
    .replace(QUOT_ENTITY_PATTERN, '"')
    .replace(APOS_ENTITY_PATTERN, "'")
    .replace(MULTISPACE_PATTERN, ' ')
    .trim()
}
