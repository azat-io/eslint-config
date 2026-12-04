# no-accumulating-spread

Disallow repeatedly copying a growing accumulator with spread.

This rule is enabled as an error in the base config.

## Rule Details

Copying all accumulated entries on every iteration makes the total work grow
with the sum of the accumulator sizes. If each iteration adds an entry, this can
become quadratic. The rule reports a potentially growing array or object that
spreads the accumulator and feeds the copy back into it.

Incorrect:

```js
let result = []
for (let item of items) {
  result = [...result, item]
}
```

```js
let result = {}
for (let item of items) {
  result = { ...result, [item.id]: item }
}
```

```js
let result = items.reduce((acc, item) => [...acc, item], [])
```

If the accumulator is private to the operation and nothing needs earlier
snapshots, build it in place instead:

```js
let result = []
for (let item of items) {
  result.push(item)
}
```

Independent copies and fixed named property updates are allowed:

```js
let copies = items.map(item => ({ ...item }))

let state = {}
for (let item of items) {
  state = { ...state, current: item }
}

let callbacks = [...listeners]
listeners.clear()
for (let callback of callbacks) {
  callback()
}
```

## Checked Patterns

- An assignment to a variable that also appears as a spread in its new value, in
  a repeated part of a loop. Initializers of `for` loops and the source of
  `for...of` or `for...in` run once per loop entry and are not treated as loop
  bodies.
- An assignment to an outer accumulator in an inline iteration callback:
  `forEach`, `map`, `filter`, `flatMap`, `some`, `every`, `find`, `findLast`,
  `reduce` or `reduceRight`.
- A direct return of a new value spreading the first parameter of an inline
  `reduce` or `reduceRight` callback. Expression bodies, block returns, returned
  assignments and conditional results are supported.

For arrays, another element or spread must be present. For objects, another
spread or a dynamic computed property must be present. A copy by itself, such as
`[...acc]` or `{ ...acc }`, and updates containing only fixed property names do
not establish growth and are skipped.

Bindings are resolved by scope, so unrelated variables with the same name are
not confused. A variable freshly declared or replaced by the loop binding,
another assignment to the accumulator in the repeated region, or a nested
function that is not a recognized inline iteration callback prevents the rule
from assuming accumulation across that boundary. Other assignments are skipped
conservatively even when they also accumulate: the rule does not analyze control
flow to distinguish them from resets.

## Limitations

The rule uses syntax and scope information, without TypeScript type checking.
Iteration methods are recognized by name, so custom methods with those names are
assumed to have the same callback behavior as array methods.

The rule does not follow aliases, named callbacks, helper functions or
accumulators stored in object properties. It does not prove that an accumulator
actually grows, how often the loop runs, or whether other calls change its
contents. Size limits and application-specific invariants can make a reported
pattern harmless.

There is no automatic fix. Replacing copies with mutation can change aliases,
saved snapshots and object property semantics. When copying is intentional,
disable the rule at that occurrence and explain why it is needed.

## Options

This rule has no options.

## Resources

- [Rule Source](https://github.com/azat-io/eslint-config/blob/main/rules/no-accumulating-spread.ts)
- [Test Source](https://github.com/azat-io/eslint-config/blob/main/test/rules/no-accumulating-spread.test.ts)
