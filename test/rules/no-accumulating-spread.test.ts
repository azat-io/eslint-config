import { createRuleTester } from 'eslint-vitest-rule-tester'
import typescriptEslint from 'typescript-eslint'
import { describe, it } from 'vitest'
import dedent from 'dedent'

import rule from '../../rules/no-accumulating-spread'

describe('no-accumulating-spread', () => {
  let { invalid, valid } = createRuleTester({
    name: 'no-accumulating-spread',
    rule,
  })

  let typescript = createRuleTester({
    configs: {
      languageOptions: {
        parser: typescriptEslint.parser,
      },
    },
    name: 'no-accumulating-spread',
    rule,
  })

  it.each([
    [
      'an array in a for-of body',
      'let acc = []; for (let item of items) acc = [...acc, item];',
    ],
    [
      'an array with a prepended item',
      'let acc = []; for (let item of items) acc = [item, ...acc];',
    ],
    [
      'an array with another spread',
      'let acc = []; for (let item of items) acc = [...acc, ...item];',
    ],
    [
      'an object with a computed key',
      'let acc = {}; for (let item of items) acc = {...acc, [item.id]: item};',
    ],
    [
      'an object with another spread',
      'let acc = {}; for (let item of items) acc = {...acc, ...item};',
    ],
    [
      'an object in a for-in body',
      'let acc = {}; for (let key in items) acc = {...acc, [key]: items[key]};',
    ],
    [
      'an array in a while body',
      'let acc = []; while (ready()) acc = [...acc, next()];',
    ],
    [
      'an array in a do-while body',
      'let acc = []; do { acc = [...acc, next()]; } while (ready());',
    ],
    [
      'an array in a for body',
      'let acc = []; for (let index = 0; index < items.length; index++) acc = [...acc, items[index]];',
    ],
    [
      'an array in a repeated loop test',
      'let acc = []; while ((acc = [...acc, next()]).length < limit) {}',
    ],
    [
      'an array in a repeated loop update',
      'let acc = []; for (; ready(); acc = [...acc, next()]) {}',
    ],
    [
      'an accumulator initialized once in a for header',
      'for (let acc = []; ready();) acc = [...acc, next()];',
    ],
    [
      'an outer accumulator inside a nested block',
      'let acc = []; for (let item of items) { if (item) { acc = [...acc, item]; } }',
    ],
    [
      'an accumulator initialized outside an inner loop',
      'for (let group of groups) { let acc = []; for (let item of group) acc = [...acc, item]; }',
    ],
    [
      'an inner loop initializer repeated by an outer loop',
      'let acc = []; for (let item of items) { for (acc = [...acc, item]; ready();) work(); }',
    ],
    [
      'an array retained by logical OR assignment',
      'let acc = []; for (let item of items) acc = [...acc, item] || fallback;',
    ],
    [
      'an array retained by nullish assignment',
      'let acc = []; for (let item of items) acc = [...acc, item] ?? fallback;',
    ],
    [
      'an array in a static field evaluated on each class definition',
      'let acc = []; for (let item of items) { class Entry { static value = (acc = [...acc, item]); } use(Entry); }',
    ],
    [
      'an array in a computed field key evaluated on each class definition',
      'let acc = []; for (let item of items) { class Entry { [(acc = [...acc, item]).length] = 0; } use(Entry); }',
    ],
  ])('reports copying %s', async (_name, code) => {
    await invalid({
      errors: [
        {
          messageId: 'accumulatingSpread',
          data: { name: 'acc' },
        },
      ],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each([
    'forEach',
    'map',
    'filter',
    'flatMap',
    'some',
    'every',
    'find',
    'findLast',
    'reduce',
    'reduceRight',
  ])('reports an outer accumulator in %s callbacks', async method => {
    await invalid({
      errors: [
        {
          messageId: 'accumulatingSpread',
          data: { name: 'acc' },
        },
      ],
      code: `let acc = []; items.${method}(item => { acc = [...acc, item]; });`,
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    [
      'an array from reduce',
      'items.reduce((acc, item) => [...acc, item], []);',
    ],
    [
      'an object from reduce',
      'items.reduce((acc, item) => ({...acc, [item.id]: item}), {});',
    ],
    [
      'an object spread from reduce',
      'items.reduce((acc, item) => ({...acc, ...item}), {});',
    ],
    [
      'an array from reduceRight',
      'items.reduceRight((acc, item) => [item, ...acc], []);',
    ],
    [
      'an array from a block-bodied reducer',
      'items.reduce((acc, item) => { return [...acc, item]; }, []);',
    ],
    [
      'an array from a function-expression reducer',
      'items.reduce(function (acc, item) { return [...acc, item]; }, []);',
    ],
    [
      'an array from a conditional return',
      'items.reduce((acc, item) => item ? [...acc, item] : acc, []);',
    ],
    [
      'an array from a branch in a reducer',
      'items.reduce((acc, item) => { if (item) return [...acc, item]; return acc; }, []);',
    ],
    [
      'an array from a logical return',
      'items.reduce((acc, item) => ready() && [...acc, item], []);',
    ],
    [
      'an array from the last sequence expression',
      'items.reduce((acc, item) => (trace(item), [...acc, item]), []);',
    ],
    [
      'an array from a static computed reduce method',
      "items['reduce']((acc, item) => [...acc, item], []);",
    ],
    [
      'an array from the left side of logical OR',
      'items.reduce((acc, item) => [...acc, item] || fallback, []);',
    ],
    [
      'an array from the left side of nullish coalescing',
      'items.reduce((acc, item) => [...acc, item] ?? fallback, []);',
    ],
  ])('reports returning %s', async (_name, code) => {
    await invalid({
      errors: [
        {
          messageId: 'accumulatingSpread',
          data: { name: 'acc' },
        },
      ],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it('reports the copied spread at its source location', async () => {
    await invalid({
      errors: [
        {
          messageId: 'accumulatingSpread',
          data: { name: 'result' },
          endColumn: 22,
          endLine: 3,
          column: 13,
          line: 3,
        },
      ],
      code: dedent`
        let result = [];
        for (let item of items) {
          result = [...result, item];
        }
      `,
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    [
      'independent objects from map',
      'items.map(item => ({...item, selected: true}));',
    ],
    ['independent arrays from map', 'items.map(item => [...item, extra]);'],
    ['assignment outside a loop', 'let acc = []; acc = [...acc, item];'],
    [
      'an independent snapshot inside a loop',
      'let acc = []; for (let item of items) { let snapshot = [...acc, item]; use(snapshot); }',
    ],
    [
      'an array copy without new items',
      'let acc = []; for (let item of items) acc = [...acc];',
    ],
    [
      'an object copy without new properties',
      'let acc = {}; for (let item of items) acc = {...acc};',
    ],
    [
      'an unchanged reducer accumulator',
      'items.reduce((acc, item) => [...acc], []);',
    ],
    [
      'fixed object properties',
      'let acc = {count: 0}; for (let item of items) acc = {...acc, count: acc.count + 1};',
    ],
    [
      'fixed reducer properties',
      'items.reduce((acc, item) => ({...acc, count: acc.count + 1}), {count: 0});',
    ],
    [
      'a fixed computed literal property',
      "items.reduce((acc, item) => ({...acc, ['count']: acc.count + 1}), {count: 0});",
    ],
    [
      'a fixed computed template property',
      'items.reduce((acc, item) => ({...acc, [`count`]: acc.count + 1}), {count: 0});',
    ],
    [
      'an accumulator recreated in the body',
      'for (let item of items) { let acc = []; acc = [...acc, item]; }',
    ],
    [
      'an accumulator recreated in a callback',
      'items.forEach(item => { let acc = []; acc = [...acc, item]; });',
    ],
    [
      'an accumulator reset on each iteration',
      'let acc = []; for (let item of items) { acc = []; acc = [...acc, item]; }',
    ],
    [
      'a loop iteration binding',
      'for (let acc of items) acc = [...acc, extra];',
    ],
    [
      'a shadowed accumulator in the body',
      'let acc = []; for (let item of items) { let acc = []; acc = [...acc, item]; }',
    ],
    [
      'a shadowed accumulator parameter',
      'let acc = []; items.map(acc => acc = [...acc, extra]);',
    ],
    [
      'a shadowed reducer accumulator',
      'items.reduce((acc, item) => { { let acc = item; return [...acc, extra]; } }, []);',
    ],
    [
      'the once-only source of a for-of loop',
      'let acc = []; for (let item of (acc = [...acc, extra])) use(item);',
    ],
    [
      'the once-only initializer of a for loop',
      'let acc = []; for (acc = [...acc, extra]; ready();) work();',
    ],
    [
      'the once-only receiver of map',
      'let acc = []; (acc = [...acc, extra]).map(item => item);',
    ],
    [
      'the once-only argument of map',
      'let acc = []; items.map((acc = [...acc, extra], mapper));',
    ],
    [
      'a deferred function created in a loop',
      'let acc = []; for (let item of items) queue(() => { acc = [...acc, item]; });',
    ],
    [
      'a function declaration created in a loop',
      'let acc = []; for (let item of items) { function append() { acc = [...acc, item]; } use(append); }',
    ],
    [
      'a method created in a loop',
      'let acc = []; for (let item of items) { let handler = { append() { acc = [...acc, item]; } }; use(handler); }',
    ],
    [
      'a deferred function inside an array callback',
      'let acc = []; items.map(item => () => { acc = [...acc, item]; });',
    ],
    [
      'a nested function returning a copy in a reducer',
      'items.reduce((acc, item) => { function copy() { return [...acc, item]; } return copy; }, []);',
    ],
    [
      'a nested value inside a returned object',
      'items.reduce((acc, item) => ({value: {...acc, ...item}}), {});',
    ],
    [
      'a nested value inside an assigned object',
      'let acc = []; for (let item of items) acc = {value: [...acc, item]};',
    ],
    [
      'a reducer copying its current item',
      'items.reduce((acc, item) => [...item, extra], []);',
    ],
    [
      'a reducer that passes its copy to another function',
      'items.reduce((acc, item) => consume([...acc, item]), []);',
    ],
    [
      'a callback on an unknown method',
      'let acc = []; items.once(item => { acc = [...acc, item]; });',
    ],
    [
      'a separate named reducer',
      'function append(acc, item) { return [...acc, item]; } items.reduce(append, []);',
    ],
    [
      'a dynamic computed method',
      'items[method]((acc, item) => [...acc, item], []);',
    ],
    [
      'a copy discarded by a sequence expression',
      'items.reduce((acc, item) => ([...acc, item], acc), []);',
    ],
    [
      'a logical assignment that does not accumulate',
      'let acc = []; for (let item of items) acc ||= [...acc, item];',
    ],
    [
      'a member assignment without binding analysis',
      'for (let item of items) state.acc = [...state.acc, item];',
    ],
    [
      'an undeclared accumulator',
      'for (let item of items) acc = [...acc, item];',
    ],
    [
      'a discarded left operand in logical AND assignment',
      'let acc = []; for (let item of items) acc = [...acc, item] && [];',
    ],
    [
      'a discarded left operand in logical AND return',
      'items.reduce((acc, item) => [...acc, item] && [], []);',
    ],
    [
      'a generator callback whose body does not run',
      'let acc = []; items.forEach(function* (item) { acc = [...acc, item]; });',
    ],
    [
      'a generator reducer whose return does not run',
      'items.reduce(function* (acc, item) { return [...acc, item]; }, []);',
    ],
    [
      'a deferred instance field created in a loop',
      'let acc = []; for (let item of items) { class Deferred { value = (acc = [...acc, item]); } queue(Deferred); }',
    ],
  ])('allows %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    'let acc: number[] = []; for (let item of items) acc = [...acc, item] as number[];',
    'let acc: number[] = []; for (let item of items) acc = [...acc, item] satisfies number[];',
    'let acc: number[] = []; for (let item of items) acc = [...(acc as number[]), item];',
    'let acc: number[] = []; for (let item of items) acc = [...acc!, item];',
    'items.reduce((acc: number[], item: number) => [...acc, item] as number[], []);',
    'items.reduce((acc: number[], item: number) => <number[]>[...acc, item], []);',
    'let acc: number[] = []; for (let item of items) acc = ([...acc, item] as number[]) satisfies number[];',
    'let acc: number[] = []; for (let item of items) acc = ([...acc, item] as number[])!;',
    'items.reduce((acc: number[], item: number) => ([...acc, item] as number[]) satisfies number[], []);',
    'items.reduce((acc: number[], item: number) => ([...acc, item] as number[])!, []);',
    'items.reduce(((acc: number[], item: number) => [...acc, item]) as (acc: number[], item: number) => number[], []);',
    'let acc: number[] = []; items.forEach(((item: number) => { acc = [...acc, item]; }) as (item: number) => void);',
  ])('reports accumulation through TypeScript wrappers in %s', async code => {
    await typescript.invalid({
      errors: [
        {
          messageId: 'accumulatingSpread',
          data: { name: 'acc' },
        },
      ],
      filename: 'example.ts',
      output: null,
      code,
    })
  })

  it('allows a TypeScript snapshot of a different binding', async () => {
    await typescript.valid({
      code: 'let acc: number[] = []; for (let item of items) { let copy = [...acc, item] satisfies number[]; use(copy); }',
      filename: 'example.ts',
    })
  })

  it('allows a top-level return in a CommonJS script', async () => {
    await valid({
      languageOptions: {
        parserOptions: { ecmaFeatures: { globalReturn: true } },
        sourceType: 'script',
      },
      code: 'let acc = []; return [...acc, item];',
      filename: 'example.cjs',
    })
  })

  it.each([
    'items.reduce((acc, item) => acc = [...acc, item], []);',
    'items.reduce((acc, item) => { return acc = [...acc, item]; }, []);',
    'var acc = []; for (var item of items) { var acc; acc = [...acc, item]; }',
  ])('reports retained accumulation in %s', async code => {
    await invalid({
      errors: [{ messageId: 'accumulatingSpread', data: { name: 'acc' } }],
      filename: 'example.js',
      output: null,
      code,
    })
  })

  it.each([
    'let acc; for (acc of items) { acc = [...acc, extra]; use(acc); }',
    'let acc; for (acc in items) { acc = [...acc, extra]; use(acc); }',
    'let acc; for ({value: acc} of items) { acc = [...acc, extra]; use(acc); }',
  ])('allows an accumulator replaced by the loop binding in %s', async code => {
    await valid({ filename: 'example.js', code })
  })

  it('allows a fresh var without an initializer in each callback', async () => {
    await valid({
      code: 'items.forEach(item => { var acc; acc = {...acc, [item.id]: item}; use(acc); });',
      filename: 'example.js',
    })
  })
})
