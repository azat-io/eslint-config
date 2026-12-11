# no-repeated-array-search

Disallow repeatedly searching the same external array inside a loop.

This rule is enabled as an error in the base config.

## Rule Details

Calling `find`, `findIndex` or `filter` on the same array for each item of
another collection repeats a linear scan. The total work depends on both
collection sizes; it is not necessarily quadratic. Precomputing a result or
building an index can avoid repeated searches.

Incorrect:

```ts
function matchUsers(users: User[], orders: Order[]) {
  for (let order of orders) {
    let user = users.find(candidate => candidate.id === order.userId)
    consume(user)
  }
}
```

If user IDs are unique and the data stays unchanged while processing orders, an
index can replace those searches:

```ts
function matchUsers(users: User[], orders: Order[]) {
  let byId = new Map(users.map(user => [user.id, user]))
  for (let order of orders) {
    consume(byId.get(order.userId))
  }
}
```

For `filter`, grouping all matching entries by key may be appropriate instead.
The rule does not choose a replacement or apply automatic fixes. Indexing must
preserve duplicate handling, result order and the effects of the predicate.
Searches that neither a precomputed result nor an index can replace are skipped,
as described in [Predicates](#predicates).

## Checked Patterns

The searched collection must be an array that is external to the repeated
region. A variable or a static property path such as `result.tries` is checked
only when its root binding does not change in that region.

Repeated regions include loop bodies, repeated loop conditions and updates, and
inline iteration callbacks on known arrays. Loop initializers and the source of
`for...of` or `for...in` run once per loop entry. They can still repeat when
enclosed by another loop.

The following are allowed:

```ts
// Two sequential passes, not a repeated search.
let selected = users.filter(isActive).map(toView)

// Each group supplies its own collection.
for (let group of groups) {
  consume(group.users.find(isActive))
}

// This array changes during the loop.
for (let order of orders) {
  users.push(order.user)
  consume(users.find(isActive))
}

// String searches are not array searches.
for (let word of words) {
  consume(text.includes(word))
}

// Each prefix needs its own scan: no index answers a prefix match.
for (let prefix of prefixes) {
  consume(users.filter(user => user.name.startsWith(prefix)))
}
```

Independent functions, deferred instance field initializers and generator
callbacks do not inherit the surrounding loop. Reassignments and recognized
direct array mutations prevent the rule from assuming the receiver is stable.
Arrays created inside the repeated region are skipped. Array literals without
spreads and tuples are conservatively treated as bounded, both as searched
collections and as outer iteration sources. Iterating them does not repeat a
search by itself, but an enclosing loop still repeats their `for...of` bodies
and inline callbacks.

## Predicates

An index replaces a search only when the predicate looks up a key of the item,
and a precomputed result only when the predicate is the same on every iteration.
The rule skips a search that fits neither case, that is, when all of the
following hold:

1. The predicate is an inline function whose body is an expression or a single
   `return` statement.
2. The predicate reads a value of the iteration. Such values are bindings
   declared in the repeated region outside the predicate, like a loop variable,
   a parameter of the outer iteration callback or a local variable of the body,
   and bindings reassigned in that region.
3. The top-level `&&` chain of the condition has no key comparison. A condition
   without `&&` is a chain of one operand. A key comparison is `===` or `==`
   between a key of the item and a value of the iteration: one side reads the
   predicate's parameters, including destructured ones, but no value of the
   iteration, and the other side reads a value of the iteration but no
   parameter.

Prefix matches, function calls with a value of the iteration, range comparisons,
`||` alternatives and membership checks in another array fall into this
category. A report about them could only be disabled.

A comparison with a constant, such as `entry.kind === 'file'`, is not a key
comparison: an index by it still leaves a scan of the matching items on each
iteration. Neither is a comparison whose item side depends on the iteration,
such as `row[column] === value`: no single index serves every iteration.

The rule still reports a search when:

- The chain has a key comparison, even among other conditions, as in
  `other.mutator === by.mutator && other !== candidate`. An index by that key
  narrows the scan, and the remaining conditions filter the matches.
- The predicate reads no value of the iteration, as in
  `user => user.active && !isBlocked(user)`. Its result can be computed once.
  The nearest repeated region decides: a variable of an outer loop is a fixed
  value inside an inner loop.
- The predicate is a reference such as `users.find(match)` or has several
  statements. The rule does not analyze such predicates.

## Array Information

The rule uses syntax and scope information for recognizable array construction
and direct TypeScript array annotations. Unknown values and string receivers are
skipped.

When the parser already provides a TypeScript program, the rule also uses its
type checker to recognize array properties, aliases and other inferred array
types. It does not create a TypeScript program or require type-aware linting.
Without type information, fewer patterns can be established and reported.

`includes` and `indexOf` are not checked; the config already enables
`unicorn/prefer-set-has` for relevant membership checks.

## Limitations

This is a conservative local analysis, not a proof of runtime complexity or data
immutability. It does not trace mutations through aliases or helper functions,
side effects of getters, or changes to array method implementations. Dynamic
property paths and separately defined iteration callbacks are skipped. Searches
on intentionally changing collections can therefore require manual review even
when no direct mutation appears next to the search.

Predicates are analyzed by syntax and scope as well. A binding declared in the
repeated region counts as a value of the iteration even when it holds the same
value each time, while a changed property of an outer object does not count.

Some repeated scans are intentional or cheap for the application's data sizes.
Disable the rule at such an occurrence with an explanation. The diagnostic alone
does not establish a performance bottleneck.

## Options

This rule has no options.

## Resources

- [Rule Source](https://github.com/azat-io/eslint-config/blob/main/rules/no-repeated-array-search.ts)
- [Test Source](https://github.com/azat-io/eslint-config/blob/main/test/rules/no-repeated-array-search.test.ts)
