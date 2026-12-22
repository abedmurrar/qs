// The hand-written lib/index.d.ts and the implementation's types must
// describe the same module: the same exports, the same option names, and
// what the implementation returns fits the declared types.
import qs = require('..')
import implementation = require('../src/index')
import type { FormatName, ParseOptions, StringifyOptions } from '../src/types'

// the same exports, both ways
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const exports: Same<keyof typeof qs, keyof typeof implementation> = true
// the same option names, both ways
const parseOptions: Same<keyof qs.IParseOptions, keyof ParseOptions> = true
const stringifyOptions: Same<keyof qs.IStringifyOptions, keyof StringifyOptions> = true
const formatNames: Same<qs.Format, FormatName> = true
void [exports, parseOptions, stringifyOptions, formatNames]

// the implementation's formats fit the declared ones, both ways
const formats: qs.Formats = implementation.formats
const formatsBack: typeof implementation.formats = qs.formats
void [formats, formatsBack]

// what the declared parse and stringify accept, the implementation accepts
// (options without callbacks: the declarations type a callback's default
// decoder or encoder more loosely)
type NoCallbacks<T> = Omit<T, 'decoder' | 'encoder' | 'filter' | 'sort' | 'serializeDate'>
const declaredParseOptions: NoCallbacks<qs.IParseOptions<boolean>> = { allowDots: true, decodeDotInKeys: true }
const declaredStringifyOptions: NoCallbacks<qs.IStringifyOptions<boolean>> = { allowDots: true, encodeDotInKeys: true }
implementation.parse('a=b', declaredParseOptions)
implementation.stringify({ a: 'b' }, declaredStringifyOptions)
const parseInput: Parameters<typeof implementation.parse>[0] = '' as Parameters<typeof qs.parse>[0]
void parseInput

// what code typed against @types/qs writes (Express and body-parser among it)
const parsed: qs.ParsedQs = qs.parse('a[b]=c', { allowPrototypes: true, arrayLimit: 20, depth: 5 })
const unknownValues: { [key: string]: unknown } = qs.parse('a=b', {
  decoder: (str, defaultDecoder, charset) => defaultDecoder(str, defaultDecoder, charset)
})
const text: string = qs.stringify(
  { a: [1, 2], b: new Date(0) },
  {
    arrayFormat: 'brackets',
    format: 'WHATWG',
    encoder: (str, defaultEncoder, charset, type, format) =>
      type === 'key' ? String(str) : defaultEncoder(str, defaultEncoder, charset) + format
  }
)
const dots: string = qs.stringify({ 'a.b': 1 }, { allowDots: true, encodeDotInKeys: true })
const rfc: 'RFC3986' = qs.formats.default
void [parsed, unknownValues, text, dots, rfc]

// @ts-expect-error parse takes a string or an object of strings
qs.parse(1)
// @ts-expect-error encodeDotInKeys needs allowDots: true
qs.stringify({}, { allowDots: false, encodeDotInKeys: true })
// @ts-expect-error not a format
qs.stringify({}, { format: 'RFC2396' })
// @ts-expect-error duplicates is combine, first or last
qs.parse('a=b', { duplicates: 'all' })
