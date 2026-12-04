import { createRuleTester } from 'eslint-vitest-rule-tester'
import typescriptEslint from 'typescript-eslint'
import { describe, it } from 'vitest'
import path from 'node:path'
import ts from 'typescript'
import dedent from 'dedent'

import rule from '../../rules/no-repeated-array-search'

describe('no-repeated-array-search', () => {
  let { invalid, valid } = createRuleTester({
    name: 'no-repeated-array-search',
    rule,
  })

  let typescript = createRuleTester({
    configs: {
      languageOptions: {
        parser: typescriptEslint.parser,
      },
    },
    name: 'no-repeated-array-search',
    rule,
  })

  it.each(['find', 'findIndex', 'filter'])(
    'reports %s on a retained external array',
    async method => {
      await invalid({
        code: `let users = [...source]; for (let order of orders) users.${method}(user => user.id === order.userId);`,
        errors: [{ messageId: 'repeatedArraySearch', data: { method } }],
        filename: 'example.js',
        output: null,
      })
    },
  )

  it('does not reuse array evidence across var redeclarations', async () => {
    await valid({
      code: 'var lookup = [...source]; var lookup = { find: customLookup }; for (let order of orders) lookup.find(match);',
      filename: 'example.js',
    })
  })

  it('does not reuse a parameter annotation after var initialization', async () => {
    await typescript.valid({
      code: 'function run(users: User[]) { var users = { find: customLookup }; for (let order of orders) users.find(match); }',
      filename: 'example.ts',
    })
  })

  it.each([
    ['a for body', 'for (let i = 0; i < count; i++) users.find(match);'],
    ['a for-in body', 'for (let key in orders) users.find(match);'],
    ['a while body', 'while (ready()) users.find(match);'],
    ['a do-while body', 'do { users.find(match); } while (ready());'],
    ['a repeated loop test', 'while (users.find(match)) advance();'],
    ['a repeated loop update', 'for (; ready(); users.find(match)) advance();'],
    [
      'an inner loop initializer repeated by an outer loop',
      'for (let order of orders) { for (users.find(match); ready();) advance(); }',
    ],
    [
      'an inner loop source repeated by an outer loop',
      'for (let order of orders) { for (let user of users.filter(match)) use(user); }',
      'filter',
    ],
    [
      'a static field evaluated with every class definition',
      'for (let order of orders) { class Entry { static value = users.find(match); } use(Entry); }',
    ],
    [
      'a computed field key evaluated with every class definition',
      'for (let order of orders) { class Entry { [users.find(match)] = 0; } use(Entry); }',
    ],
    [
      'an array read without changing its contents',
      'for (let order of orders) { use(users.length); users.find(match); }',
    ],
    [
      'a search with a computed static method name',
      'for (let order of orders) users["find"](match);',
    ],
  ])('reports a search in %s', async (_name, body, method = 'find') => {
    await invalid({
      errors: [{ messageId: 'repeatedArraySearch', data: { method } }],
      code: `let users = [...source]; ${body}`,
      filename: 'example.js',
      output: null,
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
    'findIndex',
    'findLast',
    'findLastIndex',
    'reduce',
    'reduceRight',
  ])('reports a search inside an array %s callback', async method => {
    await invalid({
      code: `let users = [...source]; let orders = [...input]; orders.${method}(order => users.find(user => user.id === order.userId));`,
      errors: [{ messageId: 'repeatedArraySearch', data: { method: 'find' } }],
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    'let users = Array.from(source);',
    'let initial = [...source]; let users = initial.map(value => value);',
    'let initial = [...source]; let users = initial.filter(Boolean);',
    'let initial = [...source]; let users = initial.slice();',
  ])('recognizes a growing array from %s', async declaration => {
    await invalid({
      errors: [{ messageId: 'repeatedArraySearch', data: { method: 'find' } }],
      code: `${declaration} for (let order of orders) users.find(match);`,
      filename: 'example.js',
      output: null,
    })
  })

  it('retains an array through a var declaration without an initializer', async () => {
    await invalid({
      code: 'var users = [...source]; for (let order of orders) { var users; users.find(match); }',
      errors: [{ messageId: 'repeatedArraySearch', data: { method: 'find' } }],
      filename: 'example.js',
      output: null,
    })
  })

  it('reports the search call at its source location', async () => {
    await invalid({
      errors: [
        {
          messageId: 'repeatedArraySearch',
          data: { method: 'find' },
          endColumn: 20,
          endLine: 3,
          column: 3,
          line: 3,
        },
      ],
      code: dedent`
        let users = [...source];
        for (let order of orders) {
          users.find(match);
        }
      `,
      filename: 'example.js',
      output: null,
    })
  })

  it.each([
    ['a single search', 'let users = [...source]; users.find(match);'],
    [
      'a sequential filter and map chain',
      'let users = [...source]; users.filter(match).map(transform);',
    ],
    [
      'a once-only for initializer',
      'let users = [...source]; for (users.find(match); ready();) work();',
    ],
    [
      'a once-only for-of source',
      'let users = [...source]; for (let user of users.filter(match)) use(user);',
    ],
    [
      'a once-only for-in source',
      'let users = [...source]; for (let key in users.filter(match)) use(key);',
    ],
    [
      'a deferred nested function',
      'let users = [...source]; for (let order of orders) queue(() => users.find(match));',
    ],
    [
      'a deferred function declaration',
      'let users = [...source]; for (let order of orders) { function later() { return users.find(match); } queue(later); }',
    ],
    [
      'a generator iteration callback',
      'let users = [...source]; let orders = [...input]; orders.map(function* () { yield users.find(match); });',
    ],
    [
      'a deferred instance field',
      'let users = [...source]; for (let order of orders) { class Entry { value = users.find(match); } queue(Entry); }',
    ],
    [
      'a fresh array in each iteration',
      'for (let order of orders) { let users = [...order.users]; users.find(match); }',
    ],
    [
      'a fresh array in each callback',
      'let orders = [...input]; orders.map(order => { let users = [...order.users]; return users.find(match); });',
    ],
    [
      'a reassigned array',
      'let users = [...source]; for (let order of orders) { users = [...order.users]; users.find(match); }',
    ],
    [
      'an array replaced by a for-of binding',
      'let users = [...source]; for (users of groups) users.find(match);',
    ],
    [
      'a shadowed collection',
      'let users = [...source]; for (let order of orders) { let users = [...order.users]; users.find(match); }',
    ],
    [
      'a bounded array literal',
      'for (let order of orders) [1, 2, 3].find(match);',
    ],
    [
      'a fixed local array',
      'let users = [1, 2, 3]; for (let order of orders) users.find(match);',
    ],
    ['an unknown collection', 'for (let order of orders) users.find(match);'],
    [
      'an unknown array initializer',
      'let users = getUsers(); for (let order of orders) users.find(match);',
    ],
    [
      'a stale array initializer replaced before the loop',
      'let users = [...source]; users = { find() { return 1; } }; for (let order of orders) users.find(match);',
    ],
    [
      'a custom object destructured from an array',
      'let [lookup] = [{ find: customLookup }, ...source]; for (let order of orders) lookup.find(match);',
    ],
    [
      'a custom method',
      'let users = { find: lookup }; for (let order of orders) users.find(match);',
    ],
    [
      'a string',
      'let users = "users"; for (let order of orders) users.indexOf(order);',
    ],
    [
      'includes handled by other rules',
      'let users = [...source]; for (let order of orders) users.includes(order);',
    ],
    [
      'a custom outer map method',
      'let users = [...source]; let orders = { map: iterate }; orders.map(order => users.find(match));',
    ],
    [
      'a once-only callback argument',
      'let users = [...source]; let orders = [...input]; orders.map(callback, users.find(match));',
    ],
    [
      'a fixed outer callback array',
      'let users = [...source]; [1, 2, 3].map(id => users.find(user => user.id === id));',
    ],
    [
      'a fixed outer for-of array',
      'let users = [...source]; for (let id of [1, 2, 3]) users.find(user => user.id === id);',
    ],
    [
      'a fixed outer array variable',
      'let users = [...source]; let ids = [1, 2, 3]; for (let id of ids) users.find(user => user.id === id);',
    ],
    [
      'a shadowed Array constructor',
      'function run(Array) { let users = Array.from(source); for (let order of orders) users.find(match); }',
    ],
    [
      'a dynamic method name',
      'let users = [...source]; for (let order of orders) users[method](match);',
    ],
  ])('allows %s', async (_name, code) => {
    await valid({ filename: 'example.js', code })
  })

  it.each([
    'users.push(order);',
    'users.pop();',
    'users.shift();',
    'users.unshift(order);',
    'users.splice(0, 1);',
    'users.sort(compare);',
    'users.reverse();',
    'users.fill(order);',
    'users.copyWithin(0, 1);',
    'users[0] = order;',
    'users.length = 0;',
    'users.length++;',
    'delete users[0];',
    'users["push"](order);',
  ])('allows searches of an array changed with %s', async mutation => {
    await valid({
      code: `let users = [...source]; for (let order of orders) { ${mutation} users.find(match); }`,
      filename: 'example.js',
    })
  })

  it.each([
    'function run(users: User[]) { for (let order of orders) users.find(match); }',
    'function run(users: readonly User[]) { for (let order of orders) users.find(match); }',
    'function run(users: Array<User>) { for (let order of orders) users.find(match); }',
    'function run(users: ReadonlyArray<User>) { for (let order of orders) users.find(match); }',
    'function run(users: User[]) { for (let order of orders) (users as User[]).find(match); }',
    'function run(users: User[]) { for (let order of orders) users!.find(match); }',
    'function run(users: unknown) { for (let order of orders) (users as User[]).find(match); }',
    'function run(users: unknown) { for (let order of orders) (<User[]>users).find(match); }',
    'function run(users: unknown) { for (let order of orders) (users satisfies User[]).find(match); }',
    'function run(users: User[], orders: Order[]) { orders.map(((order: Order) => users.find(match)) as (order: Order) => User); }',
  ])('recognizes an array from TypeScript syntax in %s', async code => {
    await typescript.invalid({
      errors: [{ messageId: 'repeatedArraySearch', data: { method: 'find' } }],
      filename: 'example.ts',
      output: null,
      code,
    })
  })

  it.each([
    'function run(users: [User, User]) { for (let order of orders) users.find(match); }',
    'function run(users: readonly [User, User]) { for (let order of orders) users.find(match); }',
    'function run(users: string) { for (let order of orders) users.indexOf(order); }',
    'function run(users: unknown) { for (let order of orders) users.find(match); }',
    'function run(users: unknown) { for (let order of orders) (users as unknown).find(match); }',
    'function run(users: User[], ids: readonly [number, number]) { for (let id of ids) users.find(user => user.id === id); }',
  ])('skips bounded or unknown TypeScript receivers in %s', async code => {
    await typescript.valid({ filename: 'example.ts', code })
  })

  it.each([
    [
      'an interface array member',
      'interface Result { users: User[] } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'an optional readonly array member',
      'interface Result { users?: readonly User[] } function run(result: Result, ids: number[]) { for (let id of ids) result.users?.find(user => user.id === id); }',
    ],
    [
      'a stable array member in an inner loop',
      'interface Group { users: User[] } function run(groups: Group[], ids: number[]) { for (let group of groups) { for (let id of ids) group.users.find(user => user.id === id); } }',
    ],
    [
      'an array type alias',
      'type Users = User[]; function run(users: Users, ids: number[]) { for (let id of ids) users.find(user => user.id === id); }',
    ],
    [
      'a union of mutable and readonly arrays',
      'interface Result { users: User[] | readonly User[] } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'a constrained generic array',
      'function run<Users extends readonly User[]>(users: Users, ids: number[]) { for (let id of ids) users.find(user => user.id === id); }',
    ],
    [
      'an array member when only a sibling property changes',
      'interface Result { users: User[]; current: number } function run(result: Result, ids: number[]) { for (let id of ids) { result.current = id; result.users.find(user => user.id === id); } }',
    ],
    [
      'an array member read in a destructuring key',
      'interface Result { users: User[] } function run(result: Result, ids: number[], next: Record<number, number>) { let other; for (let id of ids) { ({[result.users.length]: other} = next); result.users.find(user => user.id === id); } }',
    ],
    [
      'an array member read in a destructuring default',
      'interface Result { users: User[] } function run(result: Result, ids: number[], next: { count?: number }) { let other; for (let id of ids) { ({count: other = result.users.length} = next); result.users.find(user => user.id === id); } }',
    ],
    [
      'a static computed array member',
      'interface Result { users: User[] } function run(result: Result, ids: number[]) { for (let id of ids) result["users"].find(user => user.id === id); }',
    ],
    [
      'an array member when a sibling property is deleted',
      'interface Result { users: User[]; current?: number } function run(result: Result, ids: number[]) { for (let id of ids) { delete result.current; result.users.find(user => user.id === id); } }',
    ],
  ])('uses existing type information for %s', async (_name, source) => {
    await typescript.invalid({
      errors: [{ messageId: 'repeatedArraySearch', data: { method: 'find' } }],
      ...createTypedCase(source),
      output: null,
    })
  })

  it.each([
    [
      'an array member belonging to each iteration item',
      'interface Group { users: User[] } function run(groups: Group[]) { for (let group of groups) group.users.find(user => user.id === 1); }',
    ],
    [
      'an array member replaced in the loop',
      'interface Result { users: User[] } function run(result: Result, ids: number[]) { for (let id of ids) { result.users = []; result.users.find(user => user.id === id); } }',
    ],
    [
      'a replaced member root',
      'interface Result { users: User[] } function run(result: Result, ids: number[]) { for (let id of ids) { result = { users: [] }; result.users.find(user => user.id === id); } }',
    ],
    [
      'an array element mutation',
      'interface Result { users: User[] } function run(result: Result, ids: number[]) { for (let id of ids) { result.users[0] = { id }; result.users.find(user => user.id === id); } }',
    ],
    [
      'an array reached through a dynamic key',
      'interface Result { groups: Record<number, User[]> } function run(result: Result, ids: number[]) { for (let id of ids) result.groups[id].find(user => user.id === id); }',
    ],
    [
      'a tuple member',
      'interface Result { users: [User, User] } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'a union containing a string',
      'interface Result { users: User[] | string } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'an any member',
      'interface Result { users: any } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'an unconstrained generic receiver',
      'function run<Users>(users: Users, ids: number[]) { for (let id of ids) users.find(user => user.id === id); }',
    ],
    [
      'a union of bounded tuples',
      'interface Result { users: [User] | [User, User] } function run(result: Result, ids: number[]) { for (let id of ids) result.users.find(user => user.id === id); }',
    ],
    [
      'a flow-narrowed custom receiver after an array initializer',
      'function run(source: User[], ids: number[]) { let users: User[] | { find(predicate: unknown): number } = [...source]; users = { find() { return 1; } }; for (let id of ids) users.find(user => user.id === id); }',
    ],
    [
      'an array member replaced by object destructuring',
      'interface Result { users: User[] } function run(result: Result, next: Result, ids: number[]) { for (let id of ids) { ({users: result.users} = next); result.users.find(user => user.id === id); } }',
    ],
    [
      'an array member replaced by array destructuring',
      'interface Result { users: User[] } function run(result: Result, next: User[][], ids: number[]) { for (let id of ids) { [result.users] = next; result.users.find(user => user.id === id); } }',
    ],
    [
      'an array member replaced by a for-of binding',
      'interface Result { users: User[] } function run(result: Result, groups: User[][]) { for (result.users of groups) result.users.find(user => user.id === 1); }',
    ],
    [
      'an array member replaced by a destructured for-of binding',
      'interface Result { users: User[] } function run(result: Result, groups: Result[]) { for ({users: result.users} of groups) result.users.find(user => user.id === 1); }',
    ],
    [
      'an array member replaced by a destructuring default',
      'interface Result { users: User[] } function run(result: Result, next: { users?: User[] }, ids: number[]) { for (let id of ids) { ({users: result.users = []} = next); result.users.find(user => user.id === id); } }',
    ],
    [
      'an array member replaced by a rest assignment',
      'interface Result { users: User[] } function run(result: Result, next: User[], ids: number[]) { for (let id of ids) { [...result.users] = next; result.users.find(user => user.id === id); } }',
    ],
  ])('skips %s with type information', async (_name, source) => {
    await typescript.valid(createTypedCase(source))
  })
})

function createTypedCase(source: string): {
  languageOptions: { parserOptions: { programs: ts.Program[] } }
  filename: string
  code: string
} {
  let filename = path.resolve('repeated-array-search-fixture.ts')
  let code = dedent`
    interface Array<T> {
      length: number
      [index: number]: T
      find(predicate: (value: T) => unknown): T | undefined
      findIndex(predicate: (value: T) => unknown): number
      filter(predicate: (value: T) => unknown): T[]
    }
    interface ReadonlyArray<T> {
      readonly length: number
      readonly [index: number]: T
      find(predicate: (value: T) => unknown): T | undefined
      findIndex(predicate: (value: T) => unknown): number
      filter(predicate: (value: T) => unknown): T[]
    }
    interface User { id: number }
    type Record<Key extends keyof any, Value> = { [Property in Key]: Value }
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
