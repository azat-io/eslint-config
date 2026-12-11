import { createRuleTester } from 'eslint-vitest-rule-tester'
import typescriptEslint from 'typescript-eslint'
import { describe, it } from 'vitest'
import path from 'node:path'
import ts from 'typescript'
import dedent from 'dedent'

import rule from '../../rules/no-regexp-in-loop'

describe('no-regexp-in-loop', () => {
  let { invalid, valid } = createRuleTester({
    name: 'no-regexp-in-loop',
    rule,
  })

  let typescript = createRuleTester({
    configs: {
      languageOptions: {
        parser: typescriptEslint.parser,
      },
    },
    name: 'no-regexp-in-loop',
    rule,
  })

  it.each([
    'for (let index = 0; index < 3; index++) { if (index > 0) { var flags = ""; } new RegExp(/word/g, flags).test("word"); }',
    'for (let index = 0; index < 3; index++) { if (index > 0) { var source = "word"; } new RegExp(source).test("word"); }',
    'for (let entry of entries) { var text = "word"; } for (let value of values) text.match(/word/);',
  ])('ignores potentially uninitialized bindings in %s', async code => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    'for (let [value = /word/.test(text)] of rows) use(value);',
    'for (target[/word/.test(text)] of values) {}',
    'for (target[/word/.test(text)] in values) {}',
    'values.map((value = /word/.test(text)) => value);',
  ])('reports creation in repeated binding expressions in %s', async code => {
    await invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  let withoutConstructorGlobal = createRuleTester({
    configs: {
      languageOptions: {
        globals: {
          RegExp: 'off',
        },
      },
    },
    name: 'no-regexp-in-loop',
    rule,
  })

  it.each([
    [
      'a for body',
      'for (let index = 0; index < count; index++) /word/.test(value);',
    ],
    ['a for-of body', 'for (let value of values) /word/.test(value);'],
    ['a for-in body', 'for (let key in values) /word/.test(key);'],
    ['a while body', 'while (ready()) /word/.test(value);'],
    ['a do-while body', 'do { /word/.test(value); } while (ready());'],
    ['a for test', 'for (; /word/.test(next());) advance();'],
    ['a while test', 'while (/word/.test(next())) advance();'],
    ['a do-while test', 'do { advance(); } while (/word/.test(next()));'],
    ['a for update', 'for (; ready(); /word/.test(next())) advance();'],
    [
      'an inner for initializer',
      'for (let value of values) { for (/word/.test(value); ready();) advance(); }',
    ],
    [
      'an inner for-of source',
      'for (let value of values) { for (let match of /word/.exec(value)) use(match); }',
    ],
    [
      'an inner for-in source',
      'for (let value of values) { for (let key in /word/.exec(value)) use(key); }',
    ],
    [
      'a static field evaluated with every class definition',
      'for (let value of values) { class Entry { static match = /word/.test(value); } use(Entry); }',
    ],
    [
      'a computed field key evaluated with every class definition',
      'for (let value of values) { class Entry { [/word/.test(value)] = 0; } use(Entry); }',
    ],
    [
      'a static block evaluated with every class definition',
      'for (let value of values) { class Entry { static { /word/.test(value); } } use(Entry); }',
    ],
  ])('reports a literal in %s', async (_name, code) => {
    await invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each([
    'map',
    'filter',
    'forEach',
    'flatMap',
    'some',
    'every',
    'find',
    'findIndex',
    'findLast',
    'findLastIndex',
    'reduce',
    'reduceRight',
  ])('reports a literal inside an inline %s callback', async method => {
    await invalid({
      code: `values.${method}(value => /word/i.test(value));`,
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    [
      'a function expression callback',
      'values.map(function (value) { return /word/.exec(value); });',
    ],
    [
      'a statically computed callback method',
      'values["map"](value => /word/.test(value));',
    ],
    [
      'a callback on an unknown receiver',
      'getValues().filter(value => /word/.test(value));',
    ],
    [
      'a local literal used by multiple consumers',
      'for (let value of values) { let pattern = /word/; pattern.test(value); pattern.exec(value); }',
    ],
    [
      'a local constructor result',
      'values.map(value => { let pattern = new RegExp("word"); return pattern.test(value); });',
    ],
    [
      'a local literal used by a string consumer',
      'for (let value of values) { let pattern = /word/; "word".replace(pattern, value); }',
    ],
    [
      'a literal used through a computed test method',
      'for (let value of values) /word/["test"](value);',
    ],
    [
      'an optional regex test call',
      'for (let value of values) /word/.test?.(value);',
    ],
    [
      'an optional regex receiver',
      'for (let value of values) /word/?.test(value);',
    ],
    [
      'an optional string match call',
      'for (let value of values) "word".match?.(/word/);',
    ],
    [
      'an optional string receiver',
      'for (let value of values) "word"?.match(/word/);',
    ],
    [
      'a string template receiver',
      `for (let value of values) \`\${value}\`.search(/word/);`,
    ],
    [
      'a stable local string receiver',
      'let text = "word"; for (let value of values) text.replace(/word/, value);',
    ],
    [
      'a stable local string alias receiver',
      'let initial = "word"; let text = initial; for (let value of values) text.replace(/word/, value);',
    ],
  ])('reports %s', async (_name, code) => {
    await invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each(['match', 'matchAll', 'search', 'replace', 'replaceAll', 'split'])(
    'reports a regex passed to string %s',
    async method => {
      await invalid({
        code: `for (let value of values) "word".${method}(/word/i, value);`,
        errors: [{ messageId: 'regexpInLoop' }],
        filename: 'example.js',
        output: null,
      })
    },
  )

  it.each([
    'RegExp()',
    'new RegExp()',
    'RegExp("word")',
    'new RegExp("word", "i")',
    'new RegExp(`word`, `im`)',
    'RegExp(/word/i)',
    'new RegExp(/word/i)',
    'new RegExp(/word/g, "i")',
    'RegExp(/word/y, "")',
  ])('reports %s without reporting its pattern twice', async expression => {
    await invalid({
      code: `for (let value of values) ${expression}.test(value);`,
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    [
      'constant strings',
      'const source = "word"; const flags = "im"; for (let value of values) new RegExp(source, flags).test(value);',
    ],
    [
      'unchanged let bindings',
      'let source = "word"; let flags = "i"; for (let value of values) RegExp(source, flags).test(value);',
    ],
    [
      'immutable identifier chains',
      'const initial = "word"; const source = initial; const initialFlags = "i"; const flags = initialFlags; for (let value of values) new RegExp(source, flags).test(value);',
    ],
    [
      'constant strings declared in the loop',
      'for (let value of values) { const source = "word"; const flags = "i"; new RegExp(source, flags).test(value); }',
    ],
  ])('reports constructor patterns resolved from %s', async (_name, code) => {
    await invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each(['RegExp("word")', 'new RegExp("word")'])(
    'reports an unresolved global constructor in %s',
    async expression => {
      await withoutConstructorGlobal.invalid({
        code: `unrelated = input; for (let value of values) ${expression}.test(value);`,
        errors: [{ messageId: 'regexpInLoop' }],
        filename: 'example.js',
        output: null,
      })
    },
  )

  it.each([
    [
      'a constructor write before construction',
      'RegExp = custom; for (let value of values) RegExp("word").test(value);',
    ],
    [
      'a constructor write after construction',
      'for (let value of values) new RegExp("word").test(value); RegExp = custom;',
    ],
    [
      'unrelated unresolved references before a constructor write',
      'unrelated = input; consume(unrelated); RegExp = custom; for (let value of values) RegExp("word").test(value);',
    ],
    [
      'a constructor write in an enclosing function',
      'function run() { unrelated = input; RegExp = custom; for (let value of values) new RegExp("word").test(value); }',
    ],
  ])('ignores %s with the global disabled', async (_name, code) => {
    await withoutConstructorGlobal.valid({ filename: 'example.js', code })
  })

  it('reports each independent creation in a loop', async () => {
    await invalid({
      code: 'for (let value of values) { /first/.test(value); new RegExp("second").exec(value); }',
      errors: [{ messageId: 'regexpInLoop' }, { messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
    })
  })

  it('reports the literal at its source location', async () => {
    await invalid({
      errors: [
        {
          messageId: 'regexpInLoop',
          endColumn: 10,
          endLine: 2,
          column: 3,
          line: 2,
        },
      ],
      code: dedent`
        for (let value of values) {
          /word/i.test(value);
        }
      `,
      filename: 'example.js',
      output: null,
    })
  })

  it('reports the complete constructor expression at its source location', async () => {
    await invalid({
      errors: [
        {
          messageId: 'regexpInLoop',
          endColumn: 26,
          endLine: 2,
          column: 3,
          line: 2,
        },
      ],
      code: dedent`
        for (let value of values) {
          new RegExp('word', 'i').test(value);
        }
      `,
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    ['a single literal consumer', '/word/.test(value);'],
    ['a single constructor consumer', 'new RegExp("word").test(value);'],
    [
      'a reused literal created before the loop',
      'let pattern = /word/; for (let value of values) pattern.test(value);',
    ],
    [
      'a once-only for initializer',
      'for (/word/.test(value); ready();) advance();',
    ],
    [
      'a once-only for-of source',
      'for (let match of /word/.exec(value)) use(match);',
    ],
    [
      'a once-only for-in source',
      'for (let key in /word/.exec(value)) use(key);',
    ],
    [
      'a deferred arrow function',
      'for (let value of values) queue(() => /word/.test(value));',
    ],
    [
      'a deferred function declaration',
      'for (let value of values) { function later() { return /word/.test(value); } queue(later); }',
    ],
    [
      'a deferred callback nested in an iteration callback',
      'values.map(value => () => /word/.test(value));',
    ],
    [
      'a generator iteration callback',
      'values.map(function* (value) { yield /word/.test(value); });',
    ],
    [
      'an instance field initializer',
      'for (let value of values) { class Entry { match = /word/.test(value); } use(Entry); }',
    ],
    [
      'a deferred class method',
      'for (let value of values) { class Entry { match() { return /word/.test(value); } } use(Entry); }',
    ],
    [
      'an unknown callback method',
      'values.custom(value => /word/.test(value));',
    ],
    [
      'a callback passed outside the first argument',
      'values.map(transform, value => /word/.test(value));',
    ],
    [
      'a callback referenced by identifier',
      'let match = value => /word/.test(value); values.map(match);',
    ],
    [
      'a callback invoked through a dynamic method',
      'values[method](value => /word/.test(value));',
    ],
  ])('ignores %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    '/word/g',
    '/word/y',
    '/word/gi',
    'RegExp("word", "g")',
    'new RegExp("word", "y")',
    'new RegExp(/word/g)',
    'RegExp(/word/y)',
    'new RegExp(/word/i, "g")',
    'new RegExp(/word/, flags)',
    'new RegExp(source)',
    `RegExp(\`word\${value}\`)`,
    `new RegExp("word", \`i\${flags}\`)`,
    'new RegExp(getSource())',
    'new RegExp(...patterns)',
    'new RegExp("word", "i", value)',
    'RegExp(42)',
    'new RegExp(null)',
    'RegExp("word", 42)',
  ])('ignores stateful or dynamic creation %s', async expression => {
    await valid({
      code: `for (let value of values) ${expression}.test(value);`,
      filename: 'example.js',
    })
  })

  it.each([
    [
      'stateful regexes consumed by strings',
      'for (let value of values) "word".replace(/word/g, value);',
    ],
    [
      'an initialized pattern reassigned before the loop',
      'let source = "word"; source = input; for (let value of values) RegExp(source).test(value);',
    ],
    [
      'a pattern reassigned inside the loop',
      'let source = "word"; for (let value of values) { source = value; RegExp(source).test(value); }',
    ],
    [
      'reassigned flags',
      'let flags = "i"; flags = input; for (let value of values) RegExp("word", flags).test(value);',
    ],
    [
      'an uninitialized pattern binding',
      'let source; for (let value of values) RegExp(source).test(value);',
    ],
    [
      'a pattern with multiple var initializations',
      'var source = "word"; var source = input; for (let value of values) RegExp(source).test(value);',
    ],
    [
      'a pattern used before its initialization',
      'for (let value of values) { RegExp(source).test(value); let source = "word"; }',
    ],
    [
      'a pattern parameter',
      'function run(source) { for (let value of values) RegExp(source).test(value); }',
    ],
    [
      'a shadowed constructor parameter',
      'function run(RegExp) { for (let value of values) new RegExp("word").test(value); }',
    ],
    [
      'a shadowed local constructor',
      'let RegExp = custom; for (let value of values) RegExp("word").test(value);',
    ],
    [
      'a written global constructor',
      'RegExp = custom; for (let value of values) new RegExp("word").test(value);',
    ],
    [
      'a constructor written after the loop',
      'for (let value of values) RegExp("word").test(value); RegExp = custom;',
    ],
    [
      'a constructor property',
      'for (let value of values) new globalThis.RegExp("word").test(value);',
    ],
  ])('ignores %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    ['a standalone literal', 'for (let value of values) /word/;'],
    [
      'a standalone constructor',
      'for (let value of values) new RegExp("word");',
    ],
    ['a returned literal', 'values.map(value => /word/);'],
    ['a returned constructor', 'values.map(value => new RegExp("word"));'],
    ['a collected literal', 'for (let value of values) patterns.push(/word/);'],
    ['an escaping argument', 'for (let value of values) consume(/word/);'],
    ['an array of literals', 'values.map(value => [/word/]);'],
    ['an object property', 'values.map(value => ({ pattern: /word/ }));'],
    ['a regex property read', 'for (let value of values) use(/word/.source);'],
    [
      'an unknown regex method',
      'for (let value of values) /word/.custom(value);',
    ],
    [
      'an extracted regex method',
      'for (let value of values) consume(/word/.test);',
    ],
    [
      'a regex passed to an unknown receiver',
      'for (let value of values) value.replace(/word/, "replacement");',
    ],
    [
      'a custom object with a string method',
      'let text = { match: consume }; for (let value of values) text.match(/word/);',
    ],
    [
      'a reassigned string receiver',
      'let text = "word"; text = custom; for (let value of values) text.match(/word/);',
    ],
    [
      'a string receiver with a replaced var initializer',
      'var text = "word"; var text = custom; for (let value of values) text.match(/word/);',
    ],
    [
      'a string receiver used before its initialization',
      'for (let value of values) { text.match(/word/); let text = "word"; }',
    ],
    [
      'a regex passed as a replacement argument',
      'for (let value of values) "word".replace("word", /word/);',
    ],
    [
      'an unused local regex',
      'for (let value of values) { let pattern = /word/; }',
    ],
    [
      'a returned local regex',
      'values.map(value => { let pattern = /word/; pattern.test(value); return pattern; });',
    ],
    [
      'a local regex passed to an unknown consumer',
      'for (let value of values) { let pattern = /word/; pattern.test(value); consume(pattern); }',
    ],
    [
      'an aliased local regex',
      'for (let value of values) { let pattern = /word/; let alias = pattern; alias.test(value); }',
    ],
    [
      'a reassigned local regex',
      'for (let value of values) { let pattern = /word/; pattern = incoming; pattern.test(value); }',
    ],
    [
      'a local regex replaced by another var initializer',
      'for (let value of values) { var pattern = /word/; var pattern = incoming; pattern.test(value); }',
    ],
    [
      'a local regex read before its initialization',
      'for (let value of values) { pattern.test(value); let pattern = /word/; }',
    ],
    [
      'a local regex with a mutated lastIndex',
      'for (let value of values) { let pattern = /word/; pattern.lastIndex = 1; pattern.test(value); }',
    ],
    [
      'a regex assigned to an outer binding',
      'let pattern; for (let value of values) { pattern = /word/; pattern.test(value); }',
    ],
  ])('ignores %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    [
      'a type assertion around a literal',
      'for (let value of values) (/word/ as RegExp).test(value);',
    ],
    [
      'a satisfies expression around a literal',
      'for (let value of values) (/word/ satisfies RegExp).test(value);',
    ],
    [
      'a non-null assertion around a constructor result',
      'for (let value of values) new RegExp("word")!.test(value);',
    ],
    [
      'wrapped static constructor arguments',
      'for (let value of values) new RegExp("word" as string, "i" satisfies string).test(value);',
    ],
    [
      'a wrapped constructor callee',
      'for (let value of values) (RegExp as typeof RegExp)("word").test(value);',
    ],
    [
      'a wrapped local binding and consumer',
      'for (let value of values) { let pattern = /word/ as RegExp; (pattern satisfies RegExp).test(value); }',
    ],
    [
      'a type assertion around an inline callback',
      'values.map(((value: string) => /word/.test(value)) as (value: string) => boolean);',
    ],
    [
      'a satisfies expression around an inline callback',
      'values.map(((value: string) => /word/.test(value)) satisfies (value: string) => boolean);',
    ],
    [
      'an annotated string parameter',
      'function run(text: string) { for (let value of values) text.replace(/word/, value); }',
    ],
    [
      'an annotated local string',
      'let text: string = getText(); for (let value of values) text.match(/word/);',
    ],
  ])('reports %s', async (_name, code) => {
    await typescript.invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.ts',
      output: null,
      code,
    })
  })

  it.each([
    [
      'an asserted unknown string receiver',
      'for (let value of values) (text as string).match(/word/);',
    ],
    [
      'an annotated string parameter reassigned to another value',
      'function run(text: string) { text = custom; for (let value of values) text.match(/word/); }',
    ],
    [
      'a wrapped escaping regex',
      'for (let value of values) consume(/word/ as RegExp);',
    ],
    [
      'a wrapped stateful regex',
      'for (let value of values) (/word/g satisfies RegExp).test(value);',
    ],
    [
      'a union receiver annotation',
      'function run(text: string | Custom) { for (let value of values) text.match(/word/); }',
    ],
    [
      'iteration over an array literal with a const assertion',
      'for (let file of [main, fallback] as const) /node_modules/u.test(file);',
    ],
  ])('ignores %s', async (_name, code) => {
    await typescript.valid({ filename: 'example.ts', code })
  })

  it.each([
    [
      'a callback over an array literal',
      '[main, fallback].some(file => !/node_modules/u.test(file));',
    ],
    [
      'a for-of over an array literal',
      'for (let file of [main, fallback]) /node_modules/u.test(file);',
    ],
    [
      'an unchanged binding of an array literal',
      'const files = [main, fallback]; for (let file of files) /node_modules/u.test(file);',
    ],
  ])('ignores bounded iteration in %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    [
      'a callback over an array literal inside a loop',
      'for (let config of configs) [config.main, config.fallback].some(file => /node_modules/u.test(file));',
    ],
    [
      'a for-of over an array literal inside a loop',
      'for (let config of configs) { for (let file of [config.main, config.fallback]) /node_modules/u.test(file); }',
    ],
    [
      'an array literal with a spread',
      '[main, ...fallbacks].some(file => /node_modules/u.test(file));',
    ],
    [
      'a reassigned binding of an array literal',
      'let files = [main, fallback]; files = more; for (let file of files) /node_modules/u.test(file);',
    ],
  ])('reports iteration in %s', async (_name, code) => {
    await invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each([
    [
      'an optional string member',
      'interface TextNode { value?: string } function run(nodes: TextNode[]) { for (let node of nodes) node.value?.replace(/word/u, ""); }',
    ],
    [
      'a call returning a string',
      'declare function toPosix(path: string): string; function run(patterns: string[]) { return patterns.map(pattern => toPosix(pattern).replace(/word/u, "")); }',
    ],
    [
      'a union of string literals',
      'function run(kind: "first" | "second", values: string[]) { for (let value of values) kind.split(/word/u); }',
    ],
    [
      'a branded string',
      'type Path = string & { brand: "path" }; function run(file: Path, values: string[]) { for (let value of values) file.split(/word/u); }',
    ],
    [
      'a constrained generic string',
      'function run<Text extends string>(text: Text, values: string[]) { for (let value of values) text.match(/word/u); }',
    ],
  ])('reports a receiver typed as %s', async (_name, source) => {
    await typescript.invalid({
      errors: [{ messageId: 'regexpInLoop' }],
      ...createTypedCase(source),
      output: null,
    })
  })

  it.each([
    [
      'an any receiver',
      'function run(text: any, values: string[]) { for (let value of values) text.match(/word/u); }',
    ],
    [
      'a union with another type',
      'function run(text: string | number, values: string[]) { for (let value of values) text.match(/word/u); }',
    ],
    [
      'an asserted receiver of an unknown type',
      'function run(text: unknown, values: string[]) { for (let value of values) (text as string).match(/word/u); }',
    ],
    [
      'a custom receiver type',
      'interface Builder { replace(pattern: RegExp, value: string): Builder } function run(builder: Builder, values: string[]) { for (let value of values) builder.replace(/word/u, value); }',
    ],
    [
      'an unconstrained generic receiver',
      'function run<Text>(text: Text, values: string[]) { for (let value of values) text.match(/word/u); }',
    ],
    [
      'iteration over a tuple',
      'function run(files: [string, string]) { return files.some(file => /node_modules/u.test(file)); }',
    ],
  ])('ignores %s with type information', async (_name, source) => {
    await typescript.valid(createTypedCase(source))
  })
})

function createTypedCase(source: string): {
  languageOptions: { parserOptions: { programs: ts.Program[] } }
  filename: string
  code: string
} {
  let filename = path.resolve('regexp-in-loop-fixture.ts')
  let code = dedent`
    interface Array<T> {
      length: number
      [index: number]: T
      some(predicate: (value: T) => unknown): boolean
      map<Result>(callback: (value: T) => Result): Result[]
    }
    interface String {
      replace(pattern: RegExp, replacement: string): string
      match(pattern: RegExp): string[] | null
      split(separator: RegExp): string[]
    }
    interface RegExp {
      test(value: string): boolean
    }
    ${source}
  `
  let options = {
    target: ts.ScriptTarget.ESNext,
    noEmit: true,
    strict: true,
    noLib: true,
    types: [],
  }
  let host = ts.createCompilerHost(options)
  host.getSourceFile = file =>
    file === filename ?
      ts.createSourceFile(filename, code, ts.ScriptTarget.ESNext, true)
    : undefined
  let program = ts.createProgram([filename], options, host)
  return {
    languageOptions: { parserOptions: { programs: [program] } },
    filename,
    code,
  }
}
