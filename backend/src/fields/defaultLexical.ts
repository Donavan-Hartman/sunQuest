import type { RichTextAdapter } from 'payload'

export const defaultLexical = (): RichTextAdapter => {
  if (typeof window === 'undefined') {
    // SSR / Node: return a dummy adapter
    return {} as RichTextAdapter
  }

  // Browser-only imports
  const {
    lexicalEditor,
    BoldFeature,
    ItalicFeature,
    UnderlineFeature,
    LinkFeature,
    ParagraphFeature,
  } = require('@payloadcms/richtext-lexical')

  return lexicalEditor({
    features: [
      ParagraphFeature(),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      LinkFeature(),
    ],
  })
}
