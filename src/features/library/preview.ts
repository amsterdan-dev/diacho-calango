import { Lexer, type Token } from 'marked'

// Apenas texto. O HTML do Markdown nunca é injetado na interface.
function decode(text: string) {
  return text.replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
    const point = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code)
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : '�'
  }).replace(/\u200b/g, '')
}

function project(token: Token): string {
  switch (token.type) {
    case 'space':
    case 'br': return '\n'
    case 'hr':
    case 'def': return ''
    case 'html': return /^<br\s*\/?>/i.test(token.raw) ? '\n' : ''
    case 'code':
    case 'codespan':
    case 'escape': return token.text
    case 'list': return token.items.map((item: Token) => project(item)).join('\n')
    case 'table': return [token.header, ...token.rows].map(row =>
      row.map((cell: { tokens: Token[] }) => cell.tokens.map(project).join('')).join(' ')).join('\n')
  }
  if ('tokens' in token && token.tokens) return token.tokens.map(project).join('')
  return decode('text' in token ? token.text : token.raw)
}

/** Projeção compartilhada por resumo e busca. O lexer reconhece delimitadores
 * de código e escapes sem a varredura repetida de colchetes da antiga regex. */
export function notePreview(text: string) {
  if (!/[\\[\]*_`#<>~&|\n]/.test(text)) return text
  return Lexer.lex(text).map(project).join('\n').replace(/\n{2,}/g, '\n').trim()
}
