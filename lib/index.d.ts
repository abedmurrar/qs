// Hand-written, because tsc emits no declarations for a CommonJS
// `module.exports =` file. test/types.ts checks it against src/.
// The shape is that of @types/qs 6.15.1 (DefinitelyTyped, MIT), so code
// typed against @types/qs compiles unchanged, with what qs 6.16 and 6.17
// added and @types/qs 6.15.1 leaves out: stringify's `depth` option, the
// `WHATWG` format, the `format` argument a custom encoder is given, and the
// `formats` export. @types/qs's `export as namespace qs` (a browser global)
// is left out: the fork has no browser bundle.

export = QueryString

declare namespace QueryString {
  type defaultEncoder = (str: unknown, defaultEncoder?: unknown, charset?: string) => string
  type defaultDecoder = (str: string, decoder?: unknown, charset?: string) => string

  type BooleanOptional = boolean | undefined

  /** How `stringify` encodes keys and values, and writes a space. */
  type Format = 'RFC1738' | 'RFC3986' | 'WHATWG'

  interface IStringifyBaseOptions {
    delimiter?: string | undefined
    strictNullHandling?: boolean | undefined
    skipNulls?: boolean | undefined
    encode?: boolean | undefined
    encoder?:
      | ((str: any, defaultEncoder: defaultEncoder, charset: string, type: 'key' | 'value', format: Format) => string)
      | undefined
    filter?: Array<string | number> | ((prefix: string, value: any) => any) | undefined
    arrayFormat?: 'indices' | 'brackets' | 'repeat' | 'comma' | undefined
    indices?: boolean | undefined
    sort?: ((a: string, b: string) => number) | undefined
    serializeDate?: ((d: Date) => string) | undefined
    format?: Format | undefined
    encodeValuesOnly?: boolean | undefined
    addQueryPrefix?: boolean | undefined
    charset?: 'utf-8' | 'iso-8859-1' | undefined
    charsetSentinel?: boolean | undefined
    allowEmptyArrays?: boolean | undefined
    commaRoundTrip?: boolean | undefined
    /** How deep `stringify` goes into the value before it throws a RangeError (qs 6.16). */
    depth?: number | undefined
  }

  type IStringifyDynamicOptions<AllowDots extends BooleanOptional> = AllowDots extends true
    ? { allowDots?: AllowDots; encodeDotInKeys?: boolean }
    : { allowDots?: boolean; encodeDotInKeys?: false }

  type IStringifyOptions<AllowDots extends BooleanOptional = undefined> = IStringifyBaseOptions &
    IStringifyDynamicOptions<AllowDots>

  interface IParseBaseOptions {
    comma?: boolean | undefined
    delimiter?: string | RegExp | undefined
    depth?: number | false | undefined
    decoder?: ((str: string, defaultDecoder: defaultDecoder, charset: string, type: 'key' | 'value') => any) | undefined
    arrayLimit?: number | undefined
    parseArrays?: boolean | undefined
    plainObjects?: boolean | undefined
    allowPrototypes?: boolean | undefined
    allowSparse?: boolean | undefined
    parameterLimit?: number | undefined
    strictNullHandling?: boolean | undefined
    ignoreQueryPrefix?: boolean | undefined
    charset?: 'utf-8' | 'iso-8859-1' | undefined
    charsetSentinel?: boolean | undefined
    interpretNumericEntities?: boolean | undefined
    allowEmptyArrays?: boolean | undefined
    duplicates?: 'combine' | 'first' | 'last' | undefined
    strictDepth?: boolean | undefined
    strictMerge?: boolean | undefined
    throwOnLimitExceeded?: boolean | undefined
  }

  type IParseDynamicOptions<AllowDots extends BooleanOptional> = AllowDots extends true
    ? { allowDots?: AllowDots; decodeDotInKeys?: boolean }
    : { allowDots?: boolean; decodeDotInKeys?: false }

  type IParseOptions<AllowDots extends BooleanOptional = undefined> = IParseBaseOptions &
    IParseDynamicOptions<AllowDots>

  interface ParsedQs {
    [key: string]: undefined | string | ParsedQs | (string | ParsedQs)[]
  }

  /** `require('qs').formats`, also `require('qs/lib/formats')`. */
  interface Formats {
    default: 'RFC3986'
    formatters: Record<Format, (value: unknown) => string>
    RFC1738: 'RFC1738'
    RFC3986: 'RFC3986'
    WHATWG: 'WHATWG'
  }

  const formats: Formats

  function stringify(obj: any, options?: IStringifyOptions<BooleanOptional>): string
  function parse(str: string, options?: IParseOptions<BooleanOptional> & { decoder?: never | undefined }): ParsedQs
  function parse(
    str: string | Record<string, string>,
    options?: IParseOptions<BooleanOptional>
  ): { [key: string]: unknown }
}
