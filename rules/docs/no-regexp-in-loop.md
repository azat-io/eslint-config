# no-regexp-in-loop

Disallow recreating reusable regular expressions inside loops.

This rule is enabled as an error in the base config.

## Rule Details

A regular expression with an unchanged pattern can often be created once and
reused across iterations. This rule reports repeated creation when the pattern
and flags are known and the expression is used for matching without exposing the
regular expression object to other code.

Incorrect:

```ts
for (let character of text) {
  if (/\s/u.test(character)) {
    endWord()
  }
}
```

Correct:

```ts
let whitespace = /\s/u
for (let character of text) {
  if (whitespace.test(character)) {
    endWord()
  }
}
```

This avoids repeated object creation. It does not imply that the engine compiles
the pattern from scratch on every iteration, or establish a measurable
performance bottleneck.

## Checked Patterns

The rule recognizes regular expression literals and direct calls to the global
`RegExp` constructor, with or without `new`. Constructor arguments must have
known values: literal strings, template literals without substitutions, or
stable local `let` or `const` bindings initialized with those values. A regular
expression literal used as a constructor argument is also recognized. Dynamic
patterns and flags are skipped.

Expressions with the `g` or `y` flag are skipped. Reusing them can preserve
`lastIndex` between calls and change matching behavior. This exclusion also
applies to string methods that might safely reset that state.

Only matching uses are checked:

- Direct `.test()` or `.exec()` calls on the expression.
- The first argument of `.match()`, `.matchAll()`, `.search()`, `.replace()`,
  `.replaceAll()` or `.split()` on a recognizable string receiver.
- A local variable initialized with the expression, provided all its uses are
  the matching operations above and it is never reassigned.

Unknown receivers, aliases, returned expressions and regular expressions passed
to other functions or stored in collections are skipped. Such code can depend on
a fresh object's identity or mutable properties.

Repeated regions include loop bodies, loop conditions and updates, the targets
of `for...of` and `for...in`, and inline iteration callbacks such as `map`,
`filter`, `forEach` and `reduce`, including their parameter defaults. An
ordinary `for` initializer and the source of `for...of` or `for...in` run once
per loop entry. They can still repeat when enclosed by another loop.

Iteration over a fixed number of items does not repeat a creation by itself:
over an array literal without spreads, written in place or held by an unchanged
local `let` or `const` binding, or over a tuple known to the type checker. Its
`for...of` body and inline callbacks still repeat when an enclosing loop does.

Independent functions, generator callbacks and deferred instance field
initializers do not inherit the surrounding loop. A regular expression used
before a subsequent array operation is not inside that operation's callback:

```ts
// The regular expression is created once per function call.
let parts = version.replace(/^v/u, '').split('.').map(Number)

// Each iteration needs a different pattern.
let matches = patterns.map(pattern => new RegExp(pattern).test(text))

// Each returned object may need a separate identity.
let expressions = items.map(() => /example/u)

// Two known items, not an input-dependent loop.
let local = [main, fallback].some(file => !/node_modules/u.test(file))
```

## Limitations

The rule uses syntax and scope information without requiring TypeScript type
checking. String receivers are recognized from literals, template literals,
stable initializers and direct `string` annotations. Unknown values are skipped.
Bindings declared with `var` are skipped because their source order alone does
not establish that initialization has occurred.

When the parser already provides a TypeScript program, the rule also uses its
type checker. A receiver typed as a string is recognized, such as
`node.value?.replace(/\s+$/u, '')` or the result of a function returning
`string`, and a tuple counts as bounded. An assertion on the receiver itself
does not prove a string: the type of the asserted expression decides. The rule
does not create a program or require type-aware linting.

Iteration callbacks are recognized by method name. Custom methods with the same
names are assumed to have the corresponding iteration behavior. Named callbacks
and calls to separately defined functions are not followed.

The analysis assumes standard built-in matching behavior. It does not trace
changes to built-in prototypes or all possible side effects. It does not
estimate input sizes or execution frequency.

There is no automatic fix. Choosing where to reuse an expression requires
reviewing scope and execution timing. When repeated creation is intentional,
disable the rule at that occurrence with an explanation.

## Options

This rule has no options.

## Resources

- [Rule Source](https://github.com/azat-io/eslint-config/blob/main/rules/no-regexp-in-loop.ts)
- [Test Source](https://github.com/azat-io/eslint-config/blob/main/test/rules/no-regexp-in-loop.test.ts)
