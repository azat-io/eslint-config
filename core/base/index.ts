/*
  eslint perfectionist/sort-objects: [
    'error',
    {
      type: 'alphabetical',
      order: 'asc',
      partitionByNewLine: true
    }
  ]
*/

import type { Linter } from 'eslint'

import eslintCommentsPlugin from '@eslint-community/eslint-plugin-eslint-comments'
import preferLetPlugin from 'eslint-plugin-prefer-let'
import deMorganPlugin from 'eslint-plugin-de-morgan'
import importPlugin from 'eslint-plugin-import-lite'
import promisePlugin from 'eslint-plugin-promise'
import sonarjsPlugin from 'eslint-plugin-sonarjs'
import unicornPlugin from 'eslint-plugin-unicorn'
import regexpPlugin from 'eslint-plugin-regexp'
import jsdocPlugin from 'eslint-plugin-jsdoc'
import slopPlugin from 'eslint-plugin-slop'
import globals from 'globals'

import type { ConfigOptions } from '../..'

import azatIoPlugin from '../../rules'

export function base(config: ConfigOptions): Linter.Config {
  let files = ['**/*.js', '**/*.cjs', '**/*.mjs']

  if (config.typescript) {
    files.push('**/*.ts', '**/*.cts', '**/*.mts')
  }

  if (config.react || config.qwik) {
    files.push('**/*.jsx')

    if (config.typescript) {
      files.push('**/*.tsx')
    }
  }

  if (config.astro) {
    files.push('**/*.astro')
  }

  if (config.svelte) {
    files.push('**/*.svelte')
  }

  if (config.vue) {
    files.push('**/*.vue')
  }

  return {
    name: 'azat-io/base/rules',

    files,

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2025,
        ...globals.node,
      },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },

    plugins: {
      'azat-io': azatIoPlugin,
      'de-morgan': deMorganPlugin,
      'eslint-comments': eslintCommentsPlugin,
      import: importPlugin,
      jsdoc: jsdocPlugin,
      'prefer-let': preferLetPlugin,
      promise: promisePlugin,
      regexp: regexpPlugin,
      slop: slopPlugin,
      sonarjs: sonarjsPlugin,
      unicorn: unicornPlugin,
    },

    rules: {
      /**
       * Require property getters and setters to come in pairs.
       */
      'accessor-pairs': 'error',
      /**
       * Enforce `return` statements in callbacks of array methods.
       */
      'array-callback-return': [
        'error',
        {
          allowImplicit: false,
          checkForEach: false,
        },
      ],
      /**
       * Require braces around arrow function bodies only if needed.
       */
      'arrow-body-style': ['error', 'as-needed'],
      /**
       * Require to use camelcase.
       */
      camelcase: [
        'error',
        {
          ignoreGlobals: true,
          properties: 'always',
        },
      ],
      /**
       * Enforce capitalization of the first letter of a comment.
       */
      'capitalized-comments': [
        'error',
        'always',
        {
          ignoreConsecutiveComments: true,
          ignoreInlineComments: true,
          ignorePattern:
            'prettier-ignore|biome-ignore|oxlint-|webpack[A-Z]|vite-ignore|turbopack|cspell|spell-checker|c8|v8|@ts-|tslint|stylelint|noinspection|language=|https?:',
        },
      ],
      /**
       * Enforce that class methods use `this` or use `static` methods.
       */
      'class-methods-use-this': 'error',
      /**
       * Require `return` statements to either always or never specify values.
       */
      'consistent-return': 'error',
      /**
       * Require `super()` calls in constructors.
       */
      'constructor-super': 'error',
      /**
       * Require to use curly braces.
       */
      curly: ['error', 'all'],
      /**
       * Require `default` clauses in `switch` statements to be last.
       */
      'default-case-last': 'error',
      /**
       * Enforce default parameters to be last.
       */
      'default-param-last': 'error',
      /**
       * Require to use dot notation whenever possible.
       */
      'dot-notation': 'error',
      /**
       * Require the use of `===` and `!==`.
       */
      eqeqeq: 'error',
      /**
       * Enforce `for` loop update clause moving the counter in the right
       * direction.
       */
      'for-direction': 'error',
      /**
       * Disallow named function expressions.
       */
      'func-names': ['error', 'never'],
      /**
       * Enforce the consistent use of function declarations to variables.
       */
      'func-style': [
        'error',
        'declaration',
        {
          allowTypeAnnotation: true,
        },
      ],
      /**
       * Enforce return statements in getters.
       */
      'getter-return': 'error',
      /**
       * Enforce minimum identifier lengths.
       */
      'id-length': [
        'error',
        {
          exceptions: ['_', 'a', 'b', 'i', 'j', 't', 'x', 'y', 'z'],
          min: 2,
          properties: 'never',
        },
      ],
      /**
       * Require logical assignment operator shorthand.
       */
      'logical-assignment-operators': ['error', 'always'],
      /**
       * Enforce a maximum number of parameters in function definitions.
       */
      'max-params': [
        'error',
        {
          max: 3,
        },
      ],
      /**
       * Require constructor names to begin with a capital letter.
       */
      'new-cap': [
        'error',
        {
          capIsNew: false,
          newIsCap: true,
          properties: true,
        },
      ],
      /**
       * Disallow the use of `alert`, `confirm`, and `prompt`.
       */
      'no-alert': 'error',
      /**
       * Disallow `Array` constructors.
       */
      'no-array-constructor': 'error',
      /**
       * Disallow using an async function as a Promise executor.
       */
      'no-async-promise-executor': 'error',
      /**
       * Disallow await inside of loops.
       */
      'no-await-in-loop': 'error',
      /**
       * Disallow the use of `arguments.caller` or `arguments.callee`.
       */
      'no-caller': 'error',
      /**
       * Disallow lexical declarations in case clauses.
       */
      'no-case-declarations': 'error',
      /**
       * Disallow reassigning class members.
       */
      'no-class-assign': 'error',
      /**
       * Disallow comparing against -0.
       */
      'no-compare-neg-zero': 'error',
      /**
       * Disallow assignment operators in conditional expressions.
       */
      'no-cond-assign': 'error',
      /**
       * Disallow the use of `console`.
       */
      'no-console': [
        'error',
        {
          allow: ['error', 'warn', 'info', 'table'],
        },
      ],
      /**
       * Disallow reassigning `const` variables.
       */
      'no-const-assign': 'error',
      /**
       * Disallow expressions where the operation doesn't affect the value.
       */
      'no-constant-binary-expression': 'error',
      /**
       * Disallow constant expressions in conditions.
       */
      'no-constant-condition': 'error',
      /**
       * Disallow returning value from constructor.
       */
      'no-constructor-return': 'error',
      /**
       * Disallow the use of `debugger`.
       */
      'no-debugger': 'error',
      /**
       * Disallow deleting variables.
       */
      'no-delete-var': 'error',
      /**
       * Disallow duplicate `arguments` in function definitions.
       */
      'no-dupe-args': 'error',
      /**
       * Disallow duplicate class members.
       */
      'no-dupe-class-members': 'error',
      /**
       * Disallow duplicate conditions in if-else-if chains.
       */
      'no-dupe-else-if': 'error',
      /**
       * Disallow duplicate keys in object literals.
       */
      'no-dupe-keys': 'error',
      /**
       * Disallow duplicate case labels.
       */
      'no-duplicate-case': 'error',
      /**
       * Disallow empty block statements.
       */
      'no-empty': [
        'error',
        {
          allowEmptyCatch: true,
        },
      ],
      /**
       * Disallow empty destructuring patterns.
       */
      'no-empty-pattern': 'error',
      /**
       * Disallow empty static blocks.
       */
      'no-empty-static-block': 'error',
      /**
       * Disallow the use of `eval()`.
       */
      'no-eval': 'error',
      /**
       * Disallow reassigning exceptions in catch clauses.
       */
      'no-ex-assign': 'error',
      /**
       * Disallow extending native types.
       */
      'no-extend-native': 'error',
      /**
       * Disallow unnecessary calls to `.bind()`.
       */
      'no-extra-bind': 'error',
      /**
       * Disallow unnecessary boolean casts.
       */
      'no-extra-boolean-cast': 'error',
      /**
       * Disallow unnecessary labels.
       */
      'no-extra-label': 'error',
      /**
       * Disallow fallthrough of case statements.
       */
      'no-fallthrough': 'error',
      /**
       * Disallow reassigning `function` declarations.
       */
      'no-func-assign': 'error',
      /**
       * Disallow assignments to native objects or read-only global variables.
       */
      'no-global-assign': 'error',
      /**
       * Disallow the use of `eval()`-like methods.
       */
      'no-implied-eval': 'error',
      /**
       * Disallow assigning to imported bindings.
       */
      'no-import-assign': 'error',
      /**
       * Disallow irregular whitespace.
       */
      'no-irregular-whitespace': [
        'error',
        {
          skipComments: true,
          skipJSXText: true,
          skipRegExps: true,
          skipStrings: true,
          skipTemplates: true,
        },
      ],
      /**
       * Disallow the use of the `__iterator__` property.
       */
      'no-iterator': 'error',
      /**
       * Disallow labels that share a name with a variable.
       */
      'no-label-var': 'error',
      /**
       * Disallow labeled statements.
       */
      'no-labels': [
        'error',
        {
          allowLoop: false,
          allowSwitch: false,
        },
      ],
      /**
       * Disallow unnecessary nested blocks.
       */
      'no-lone-blocks': 'error',
      /**
       * Disallow function declarations that contain unsafe references inside
       * loop statements.
       */
      'no-loop-func': 'error',
      /**
       * Disallow literal numbers that lose precision.
       */
      'no-loss-of-precision': 'error',
      /**
       * Disallow use of chained assignment expressions.
       */
      'no-multi-assign': 'error',
      /**
       * Disallow multiline strings.
       */
      'no-multi-str': 'error',
      /**
       * Disallow nested ternary expressions.
       */
      'no-nested-ternary': 'error',
      /**
       * Disallow `new` operators outside of assignments or comparisons.
       */
      'no-new': 'error',
      /**
       * Disallow `new` operators with the Function object.
       */
      'no-new-func': 'error',
      /**
       * Disallow `new` operators with global non-constructor functions.
       */
      'no-new-native-nonconstructor': 'error',
      /**
       * Disallow `new` operators with the `String`, `Number`, and `Boolean`
       * objects.
       */
      'no-new-wrappers': 'error',
      /**
       * Disallow `\8` and `\9` escape sequences in string literals.
       */
      'no-nonoctal-decimal-escape': 'error',
      /**
       * Disallow calling global object properties as functions.
       */
      'no-obj-calls': 'error',
      /**
       * Disallow calls to the Object constructor without an argument.
       */
      'no-object-constructor': 'error',
      /**
       * Disallow octal literals.
       */
      'no-octal': 'error',
      /**
       * Disallow octal escape sequences in string literals.
       */
      'no-octal-escape': 'error',
      /**
       * Disallow reassigning function parameters.
       */
      'no-param-reassign': 'error',
      /**
       * Disallow returning values from Promise executor functions.
       */
      'no-promise-executor-return': 'error',
      /**
       * Disallow the use of the `__proto__` property.
       */
      'no-proto': 'error',
      /**
       * Disallow calling some `Object.prototype` methods directly on objects.
       */
      'no-prototype-builtins': 'error',
      /**
       * Disallow variable redeclaration.
       */
      'no-redeclare': 'error',
      /**
       * Disallow assignment operators in return statements.
       */
      'no-return-assign': ['error', 'except-parens'],
      /**
       * Disallow assignments where both sides are exactly the same.
       */
      'no-self-assign': [
        'error',
        {
          props: true,
        },
      ],
      /**
       * Disallow comparisons where both sides are exactly the same.
       */
      'no-self-compare': 'error',
      /**
       * Disallow returning values from setters.
       */
      'no-setter-return': 'error',
      /**
       * Disallow variable declarations from shadowing variables declared in the
       * outer scope.
       */
      'no-shadow': 'error',
      /**
       * Disallow identifiers from shadowing restricted names.
       */
      'no-shadow-restricted-names': 'error',
      /**
       * Disallow sparse arrays.
       */
      'no-sparse-arrays': 'error',
      /**
       * Disallow template literal placeholder syntax in regular strings.
       */
      'no-template-curly-in-string': 'error',
      /**
       * Disallow `this`/`super` before calling `super()` in constructors.
       */
      'no-this-before-super': 'error',
      /**
       * Disallow throwing literals as exceptions.
       */
      'no-throw-literal': 'error',
      /**
       * Disallow let or var variables that are read but never assigned.
       */
      'no-unassigned-vars': 'error',
      /**
       * Disallow the use of undeclared variables unless mentioned in `\/*global
       * \/` comments.
       */
      'no-undef': 'error',
      /**
       * Disallow confusing multiline expressions.
       */
      'no-unexpected-multiline': 'error',
      /**
       * Disallow infinite loops.
       */
      'no-unmodified-loop-condition': 'error',
      /**
       * Disallow ternary operators when simpler alternatives exist.
       */
      'no-unneeded-ternary': [
        'error',
        {
          defaultAssignment: true,
        },
      ],
      /**
       * Disallow unreachable code after `return`, `throw`, `continue`, and
       * `break` statements.
       */
      'no-unreachable': 'error',
      /**
       * Disallow loops with a body that allows only one iteration.
       */
      'no-unreachable-loop': 'error',
      /**
       * Disallow control flow statements in finally blocks.
       */
      'no-unsafe-finally': 'error',
      /**
       * Disallow negating the left operand of relational operators.
       */
      'no-unsafe-negation': 'error',
      /**
       * Disallow use of optional chaining in contexts where the `undefined`
       * value is not allowed.
       */
      'no-unsafe-optional-chaining': 'error',
      /**
       * Disallow unused expressions.
       */
      'no-unused-expressions': [
        'error',
        {
          allowShortCircuit: true,
          allowTaggedTemplates: true,
          allowTernary: true,
        },
      ],
      /**
       * Disallow unused labels.
       */
      'no-unused-labels': 'error',
      /**
       * Disallow unused private class members.
       */
      'no-unused-private-class-members': 'error',
      /**
       * Disallow unused variables.
       */
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          varsIgnorePattern: '^_',
        },
      ],
      /**
       * Disallow the use of variables before they are defined.
       */
      'no-use-before-define': [
        'error',
        {
          classes: false,
          functions: false,
          variables: false,
        },
      ],
      /**
       * Disallow variable assignments when the value is not used.
       */
      'no-useless-assignment':
        config.astro || config.react || config.qwik ? 'off' : 'error',
      /**
       * Disallow useless backreferences in regular expressions.
       */
      'no-useless-backreference': 'error',
      /**
       * Disallow unnecessary calls to `.call()` and `.apply()`.
       */
      'no-useless-call': 'error',
      /**
       * Disallow unnecessary catch clauses.
       */
      'no-useless-catch': 'error',
      /**
       * Disallow unnecessary computed property keys in objects and classes.
       */
      'no-useless-computed-key': 'error',
      /**
       * Disallow unnecessary constructors.
       */
      'no-useless-constructor': 'error',
      /**
       * Disallow unnecessary escape characters.
       */
      'no-useless-escape': 'error',
      /**
       * Disallow renaming import, export, and destructured assignments to the
       * same name.
       */
      'no-useless-rename': 'error',
      /**
       * Disallow redundant return statements.
       */
      'no-useless-return': 'error',
      /**
       * Require `let` or `const` instead of `var`.
       */
      'no-var': 'error',
      /**
       * Disallow `void` operators.
       */
      'no-void': [
        'error',
        {
          allowAsStatement: true,
        },
      ],
      /**
       * Disallow `with` statements.
       */
      'no-with': 'error',
      /**
       * Require method and property shorthand syntax for object literals.
       */
      'object-shorthand': ['error', 'always'],
      /**
       * Enforce variables to be declared either together or separately in
       * functions.
       */
      'one-var': [
        'error',
        {
          initialized: 'never',
        },
      ],
      /**
       * Require assignment operator shorthand where possible.
       */
      'operator-assignment': ['error', 'always'],
      /**
       * Require using arrow functions for callbacks.
       */
      'prefer-arrow-callback': 'error',
      /**
       * Require destructuring from arrays and/or objects.
       */
      'prefer-destructuring': 'error',
      /**
       * Disallow the use of `Math.pow` in favor of the `**` operator.
       */
      'prefer-exponentiation-operator': 'error',
      /**
       * Disallow `parseInt()` and `Number.parseInt()` in favor of binary,
       * octal, and hexadecimal literals.
       */
      'prefer-numeric-literals': 'error',
      /**
       * Disallow use of `Object.prototype.hasOwnProperty.call()` and prefer use
       * of `Object.hasOwn()`.
       */
      'prefer-object-has-own': 'error',
      /**
       * Disallow using `Object.assign` with an object literal as the first
       * argument and prefer the use of object spread instead.
       */
      'prefer-object-spread': 'error',
      /**
       * Require using Error objects as Promise rejection reasons.
       */
      'prefer-promise-reject-errors': 'error',
      /**
       * Disallow use of the `RegExp` constructor in favor of regular expression
       * literals.
       */
      'prefer-regex-literals': [
        'error',
        {
          disallowRedundantWrapping: true,
        },
      ],
      /**
       * Require rest parameters instead of arguments.
       */
      'prefer-rest-params': 'error',
      /**
       * Require spread operators instead of `.apply()`.
       */
      'prefer-spread': 'error',
      /**
       * Require template literals instead of string concatenation.
       */
      'prefer-template': 'error',
      /**
       * Disallow losing originally caught error when re-throwing custom errors.
       */
      'preserve-caught-error': 'error',
      /**
       * Disallow async functions which have no `await` expression.
       */
      'require-await': 'error',
      /**
       * Require generator functions to contain `yield`.
       */
      'require-yield': 'error',
      /**
       * Disallow strict mode directives.
       */
      strict: ['error', 'never'],
      /**
       * Require symbol descriptions.
       */
      'symbol-description': 'error',
      /**
       * Require calls to `isNaN()` when checking for `NaN`.
       */
      'use-isnan': [
        'error',
        {
          enforceForIndexOf: true,
          enforceForSwitchCase: true,
        },
      ],
      /**
       * Enforce comparing `typeof` expressions against valid strings.
       */
      'valid-typeof': [
        'error',
        {
          requireStringLiterals: true,
        },
      ],
      /**
       * Disallow "Yoda" conditions.
       */
      yoda: ['error', 'never'],

      /**
       * Require the filename to match the main export of a module. Export names
       * that runtimes and frameworks dictate do not have to match.
       */
      'azat-io/filename-matches-export': [
        'error',
        {
          allow: getDictatedExportNames(config),
        },
      ],

      /**
       * Disallow copying a growing accumulator with spread on every iteration.
       */
      'azat-io/no-accumulating-spread': 'error',

      /**
       * Disallow recreating reusable regular expressions inside loops.
       */
      'azat-io/no-regexp-in-loop': 'error',

      /**
       * Disallow repeatedly searching the same external array inside a loop.
       */
      'azat-io/no-repeated-array-search': 'error',

      /**
       * Require JSDoc comments instead of line comments. Directives for tools,
       * such as `eslint-disable-next-line` and `@ts-expect-error`, stay line
       * comments.
       */
      'azat-io/prefer-jsdoc-comments': 'error',

      /**
       * Transforms the negation of a conjunction into the equivalent
       * disjunction of negations according to De Morgan’s first law.
       */
      'de-morgan/no-negated-conjunction': 'error',
      /**
       * Transforms the negation of a disjunction into the equivalent
       * conjunction of negations according to De Morgan’s second law.
       */
      'de-morgan/no-negated-disjunction': 'error',

      /**
       * Require a `eslint-enable` comment for every `eslint-disable` comment.
       */
      'eslint-comments/disable-enable-pair': 'error',
      /**
       * Disallow a `eslint-enable` comment for multiple `eslint-disable`
       * comments.
       */
      'eslint-comments/no-aggregating-enable': 'error',
      /**
       * Disallow duplicate `eslint-disable` comments.
       */
      'eslint-comments/no-duplicate-disable': 'error',
      /**
       * Disallow `eslint-disable` comments without rule names.
       */
      'eslint-comments/no-unlimited-disable': 'error',
      /**
       * Disallow unused `eslint-enable` comments.
       */
      'eslint-comments/no-unused-enable': 'error',

      /**
       * Require that type-only named specifiers be written only as part of
       * high-level type-only imports and never with an embedded marker.
       */
      'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      /**
       * Require all imports appear before other statements.
       */
      'import/first': 'error',
      /**
       * Enforce having one or more empty lines after the last top-level import
       * statement or require call.
       */
      'import/newline-after-import': 'error',

      /**
       * Check that `@access` tags use one of the following values: `"package"`,
       * `"private"`, `"protected"`, `"public"`.
       */
      'jsdoc/check-access': 'error',
      /**
       * Report invalid alignment of JSDoc block asterisks.
       */
      'jsdoc/check-alignment': 'error',
      /**
       * Ensure that parameter names in JSDoc are matched by corresponding items
       * in the function declaration.
       */
      'jsdoc/check-param-names': [
        'error',
        {
          checkDestructured: false,
        },
      ],
      /**
       * Ensure that property names in JSDoc are not duplicated on the same
       * block and that nested properties have defined roots.
       */
      'jsdoc/check-property-names': 'error',
      /**
       * Report if syntax not encouraged for the mode of JSDoc.
       */
      'jsdoc/check-syntax': 'error',
      /**
       * Report if block tag names are invalid.
       */
      'jsdoc/check-tag-names': 'error',
      /**
       * Check that any `@template` names are actually used in the connected
       * `@typedef`, `@callback`, `@function` or type structure.
       */
      'jsdoc/check-template-names': 'error',
      /**
       * Report if types are invalid.
       */
      'jsdoc/check-types': 'error',
      /**
       * Check for expected content within some miscellaneous tags (`@version`,
       * `@since`, `@license`, `@author`).
       */
      'jsdoc/check-values': 'error',
      /**
       * Check tags that are expected to be empty (e.g., `@abstract` or
       * `@async`), reporting if they have content.
       */
      'jsdoc/empty-tags': 'error',
      /**
       * Report use of JSDoc tags in non-tag positions.
       */
      'jsdoc/escape-inline-tags': 'error',
      /**
       * Report an issue with any non-constructor function using `@implements`.
       */
      'jsdoc/implements-on-classes': 'error',
      /**
       * Report an issue if JSDoc `import()` statements point to a package which
       * is not listed in `dependencies` or `devDependencies`.
       */
      'jsdoc/imports-as-dependencies': 'error',
      /**
       * Report on JSDoc texts that serve only to restate their attached name.
       */
      'jsdoc/informative-docs': 'error',
      /**
       * Control how and whether jsdoc blocks can be expressed as single or
       * multiple line blocks.
       */
      'jsdoc/multiline-blocks': 'error',
      /**
       * Check for multi-line-style comments which fail to meet the criteria of
       * a JSDoc block.
       */
      'jsdoc/no-bad-blocks': 'error',
      /**
       * Prevent empty lines in the block description.
       */
      'jsdoc/no-blank-block-descriptions': 'error',
      /**
       * Report blocks with whitespace only.
       */
      'jsdoc/no-blank-blocks': 'error',
      /**
       * Report defaults being used on the relevant portion of `@param` or
       * `@default`.
       */
      'jsdoc/no-defaults': 'error',
      /**
       * Prevent usage of multiple asterisks at the beginning of lines.
       */
      'jsdoc/no-multi-asterisks': 'error',
      /**
       * Check that types in jsdoc comments are defined.
       */
      'jsdoc/no-undefined-types': 'error',
      /**
       * Prefer `@import` tags to inline `import()` statements.
       */
      'jsdoc/prefer-import-tag': 'error',
      /**
       * Requires that each JSDoc line starts with an `*`.
       */
      'jsdoc/require-asterisk-prefix': 'error',
      /**
       * Require that all functions (or optionally other structures) with a
       * JSDoc block have a description.
       */
      'jsdoc/require-description': 'error',
      /**
       * Requires that block description, explicit `@description`, and
       * `@param/@returns` tag descriptions are written in complete sentences.
       */
      'jsdoc/require-description-complete-sentence': 'error',
      /**
       * Require a hyphen before the `@param` description.
       */
      'jsdoc/require-hyphen-before-param-description': 'error',
      /**
       * Require that all function parameters are documented.
       */
      'jsdoc/require-param': [
        'error',
        {
          checkDestructured: false,
        },
      ],
      /**
       * Require that each `@param` tag has a description value.
       */
      'jsdoc/require-param-description': 'error',
      /**
       * Require that all `@param` tags have names.
       */
      'jsdoc/require-param-name': 'error',
      /**
       * Require that each `@param` tag has a type value (within curly
       * brackets).
       */
      'jsdoc/require-param-type': 'error',
      /**
       * Requires that all `@typedef` and `@namespace` tags have `@property`
       * tags when their type is a plain `object`, `Object`, or `PlainObject`.
       */
      'jsdoc/require-property': 'error',
      /**
       * Require that each `@property` tag has a description value.
       */
      'jsdoc/require-property-description': 'error',
      /**
       * Require that all `@property` tags have names.
       */
      'jsdoc/require-property-name': 'error',
      /**
       * Require that each `@property` tag has a type value (within curly
       * brackets).
       */
      'jsdoc/require-property-type': 'error',
      /**
       * Require that return statements are documented.
       */
      'jsdoc/require-returns': 'error',
      /**
       * Require a return statement (or non-`undefined` Promise resolve value)
       * be present in a function body if a `@returns` tag.
       */
      'jsdoc/require-returns-check': 'error',
      /**
       * Require that the `@returns` tag has a description value.
       */
      'jsdoc/require-returns-description': 'error',
      /**
       * Require that `@returns` tag has a type value (in curly brackets).
       */
      'jsdoc/require-returns-type': 'error',
      /**
       * Require that `@template` tag has a description.
       */
      'jsdoc/require-template-description': 'error',
      /**
       * Ensure that if a `@yields` is present that a `yield`.
       */
      'jsdoc/require-yields-check': 'error',
      /**
       * See that rule for the rationale behind preferring the function
       * property.
       */
      'jsdoc/ts-method-signature-style': ['error', 'method'],
      /**
       * Warns against use of the empty object type which, in TypeScript, means
       * "any value that is defined".
       */
      'jsdoc/ts-no-empty-object-type': 'error',
      /**
       * Catches unnecessary template expressions such as string expressions
       * within a template literal.
       */
      'jsdoc/ts-no-unnecessary-template-expression': 'error',
      /**
       * Chooses the more succinct function property over a call signature if
       * there are no other properties on the signature.
       */
      'jsdoc/ts-prefer-function-type': 'error',
      /**
       * Requires all types/namepaths to be valid JSDoc, Closure compiler, or
       * TypeScript types.
       */
      'jsdoc/valid-types': 'error',

      /**
       * Encourage semantic of usage of `let` and `const`.
       */
      'prefer-let/prefer-let': [
        'error',
        {
          forceUpperCaseConst: true,
        },
      ],

      /**
       * Enforce the use of `catch()` on un-returned promises.
       */
      'promise/catch-or-return': 'error',
      /**
       * Disallow calling `cb()` inside of a `then()`.
       */
      'promise/no-callback-in-promise': 'error',
      /**
       * Disallow nested then() or catch() statements.
       */
      'promise/no-nesting': 'error',
      /**
       * Disallow calling `new` on a Promise static method.
       */
      'promise/no-new-statics': 'error',
      /**
       * Disallow to use promises inside of callbacks.
       */
      'promise/no-promise-in-callback': 'error',
      /**
       * Disallow return statements in `finally()`.
       */
      'promise/no-return-in-finally': 'error',
      /**
       * Disallow wrapping values in `Promise.resolve` or `Promise.reject` when
       * not needed.
       */
      'promise/no-return-wrap': 'error',
      /**
       * Enforce consistent param names and ordering when creating new promises.
       */
      'promise/param-names': 'error',
      /**
       * Prefer `catch` to `then(a, b)`/`then(null, b)` for handling errors.
       */
      'promise/prefer-catch': 'error',
      /**
       * Disallow use of non-standard Promise static methods.
       */
      'promise/spec-only': 'error',
      /**
       * Check number of arguments are passed to Promise functions.
       */
      'promise/valid-params': 'error',

      /**
       * Disallow confusing quantifiers.
       */
      'regexp/confusing-quantifier': 'error',
      /**
       * Enforce consistent escaping of control characters.
       */
      'regexp/control-character-escape': 'error',
      /**
       * Enforce lowercase.
       */
      'regexp/letter-case': [
        'error',
        {
          caseInsensitive: 'lowercase',
          controlEscape: 'uppercase',
          hexadecimalEscape: 'lowercase',
          unicodeEscape: 'uppercase',
        },
      ],
      /**
       * Enforce match any character style.
       */
      'regexp/match-any': 'error',
      /**
       * Enforce use of escapes on negation.
       */
      'regexp/negation': 'error',
      /**
       * Disallow elements that contradict assertions.
       */
      'regexp/no-contradiction-with-assertion': 'error',
      /**
       * Disallow control characters.
       */
      'regexp/no-control-character': 'error',
      /**
       * Disallow duplicate characters in the RegExp character class.
       */
      'regexp/no-dupe-characters-character-class': 'error',
      /**
       * Disallow duplicate disjunctions.
       */
      'regexp/no-dupe-disjunctions': 'error',
      /**
       * Disallow alternatives without elements.
       */
      'regexp/no-empty-alternative': 'error',
      /**
       * Disallow capturing group that captures empty.
       */
      'regexp/no-empty-capturing-group': 'error',
      /**
       * Disallow character classes that match no characters.
       */
      'regexp/no-empty-character-class': 'error',
      /**
       * Disallow empty group.
       */
      'regexp/no-empty-group': 'error',
      /**
       * Disallow empty lookahead assertion or empty lookbehind assertion.
       */
      'regexp/no-empty-lookarounds-assertion': 'error',
      /**
       * Disallow empty string literals in character classes.
       */
      'regexp/no-empty-string-literal': 'error',
      /**
       * Disallow escape backspace `[\b]`.
       */
      'regexp/no-escape-backspace': 'error',
      /**
       * Disallow invalid regular expression strings in `RegExp` constructors.
       */
      'regexp/no-invalid-regexp': 'error',
      /**
       * Disallow invisible raw character.
       */
      'regexp/no-invisible-character': 'error',
      /**
       * Disallow lazy quantifiers at the end of an expression.
       */
      'regexp/no-lazy-ends': 'error',
      /**
       * Disallow legacy RegExp features.
       */
      'regexp/no-legacy-features': 'error',
      /**
       * Disallow capturing groups that do not behave as one would expect.
       */
      'regexp/no-misleading-capturing-group': 'error',
      /**
       * Disallow missing `g` flag in patterns used in `String#matchAll` and
       * `String#replaceAll`.
       */
      'regexp/no-missing-g-flag': 'error',
      /**
       * Disallow non-standard flags.
       */
      'regexp/no-non-standard-flag': 'error',
      /**
       * Disallow obscure character ranges.
       */
      'regexp/no-obscure-range': 'error',
      /**
       * Disallow octal escape sequence.
       */
      'regexp/no-octal': 'error',
      /**
       * Disallow optional assertions.
       */
      'regexp/no-optional-assertion': 'error',
      /**
       * Disallow backreferences that reference a group that might not be
       * matched.
       */
      'regexp/no-potentially-useless-backreference': 'error',
      /**
       * Disallow standalone backslashes `\`.
       */
      'regexp/no-standalone-backslash': 'error',
      /**
       * Disallow exponential and polynomial backtracking.
       */
      'regexp/no-super-linear-backtracking': 'error',
      /**
       * Disallow trivially nested assertions.
       */
      'regexp/no-trivially-nested-assertion': 'error',
      /**
       * Disallow nested quantifiers that can be rewritten as one quantifier.
       */
      'regexp/no-trivially-nested-quantifier': 'error',
      /**
       * Disallow unused capturing group.
       */
      'regexp/no-unused-capturing-group': 'error',
      /**
       * Disallow assertions that are known to always accept (or reject).
       */
      'regexp/no-useless-assertions': 'error',
      /**
       * Disallow useless backreferences in regular expressions.
       */
      'regexp/no-useless-backreference': 'error',
      /**
       * Disallow character class with one character.
       */
      'regexp/no-useless-character-class': 'error',
      /**
       * Disallow useless `$` replacements in replacement string.
       */
      'regexp/no-useless-dollar-replacements': 'error',
      /**
       * Disallow unnecessary escape characters in RegExp.
       */
      'regexp/no-useless-escape': 'error',
      /**
       * Disallow unnecessary regex flags.
       */
      'regexp/no-useless-flag': 'error',
      /**
       * Disallow unnecessarily non-greedy quantifiers.
       */
      'regexp/no-useless-lazy': 'error',
      /**
       * Disallow unnecessary non-capturing group.
       */
      'regexp/no-useless-non-capturing-group': 'error',
      /**
       * Disallow quantifiers that can be removed.
       */
      'regexp/no-useless-quantifier': 'error',
      /**
       * Disallow unnecessary character ranges.
       */
      'regexp/no-useless-range': 'error',
      /**
       * Disallow unnecessary elements in expression character classes.
       */
      'regexp/no-useless-set-operand': 'error',
      /**
       * Disallow string disjunction of single characters in `\q{...}`.
       */
      'regexp/no-useless-string-literal': 'error',
      /**
       * Disallow unnecessary `{n,m}` quantifier.
       */
      'regexp/no-useless-two-nums-quantifier': 'error',
      /**
       * Disallow quantifiers with a maximum of zero.
       */
      'regexp/no-zero-quantifier': 'error',
      /**
       * Disallow the alternatives of lookarounds that end with a non-constant
       * quantifier.
       */
      'regexp/optimal-lookaround-quantifier': 'error',
      /**
       * Require optimal quantifiers for concatenated quantifiers.
       */
      'regexp/optimal-quantifier-concatenation': 'error',
      /**
       * Enforce using character class.
       */
      'regexp/prefer-character-class': 'error',
      /**
       * Enforce using `\d`.
       */
      'regexp/prefer-d': 'error',
      /**
       * Enforce escape of replacement `$` character `$$`.
       */
      'regexp/prefer-escape-replacement-dollar-char': 'error',
      /**
       * Prefer lookarounds over capturing group that do not replace.
       */
      'regexp/prefer-lookaround': 'error',
      /**
       * Enforce using named backreferences.
       */
      'regexp/prefer-named-backreference': 'error',
      /**
       * Enforce using named capture groups.
       */
      'regexp/prefer-named-capture-group': 'error',
      /**
       * Enforce using named replacement.
       */
      'regexp/prefer-named-replacement': 'error',
      /**
       * Enforce using `+` quantifier.
       */
      'regexp/prefer-plus-quantifier': 'error',
      /**
       * Prefer predefined assertion over equivalent lookarounds.
       */
      'regexp/prefer-predefined-assertion': 'error',
      /**
       * Enforce using quantifier.
       */
      'regexp/prefer-quantifier': 'error',
      /**
       * Enforce using `?` quantifier.
       */
      'regexp/prefer-question-quantifier': 'error',
      /**
       * Enforce using character class range.
       */
      'regexp/prefer-range': 'error',
      /**
       * Prefer character class set operations instead of lookarounds.
       */
      'regexp/prefer-set-operation': 'error',
      /**
       * Enforce using `*` quantifier.
       */
      'regexp/prefer-star-quantifier': 'error',
      /**
       * Enforce use of unicode codepoint escapes.
       */
      'regexp/prefer-unicode-codepoint-escapes': 'error',
      /**
       * Enforce using `\w`.
       */
      'regexp/prefer-w': 'error',
      /**
       * Enforce the use of the `u` flag.
       */
      'regexp/require-unicode-regexp': 'error',
      /**
       * Require simplify set operations.
       */
      'regexp/simplify-set-operations': 'error',
      /**
       * Sort alternatives if order doesn't matter.
       */
      'regexp/sort-alternatives': 'error',
      /**
       * Enforces elements order in character class.
       */
      'regexp/sort-character-class-elements': 'error',
      /**
       * Require regex flags to be sorted.
       */
      'regexp/sort-flags': 'error',
      /**
       * Disallow not strictly valid regular expressions.
       */
      'regexp/strict': 'error',
      /**
       * Enforce consistent usage of unicode escape or unicode codepoint escape.
       */
      'regexp/unicode-escape': 'error',
      /**
       * Enforce consistent naming of unicode properties.
       */
      'regexp/unicode-property': 'error',
      /**
       * Use the `i` flag if it simplifies the pattern.
       */
      'regexp/use-ignore-case': 'error',

      /**
       * Limit logical comment blocks by word count.
       */
      'slop/max-comment-length': 'error',
      /**
       * Disallow nested TypeScript type assertions that discard type evidence.
       */
      'slop/no-chained-type-assertions': 'error',
      /**
       * Disallow literal em dashes in source text.
       */
      'slop/no-em-dash': 'error',
      /**
       * Disallow inflated vocabulary in comments.
       */
      'slop/no-jargon': 'error',
      /**
       * Disallow classes that group only static members.
       */
      'slop/no-static-only-class': 'error',
      /**
       * Disallow low-use top-level functions that only forward arguments or
       * read a property.
       */
      'slop/no-trivial-functions': 'error',
      /**
       * Disallow top-level TypeScript aliases that add no structure to a
       * primitive or `unknown`.
       */
      'slop/no-trivial-type-aliases': 'error',

      /**
       * Require parameters to be passed in the correct order.
       */
      'sonarjs/arguments-order': 'error',
      /**
       * Require `for...in` loops to be filtered before acting on them.
       */
      'sonarjs/for-in': 'error',
      /**
       * Collapse `if` statements if statements can be merged.
       */
      'sonarjs/no-collapsible-if': 'error',
      /**
       * Disallow for branches in a conditional structure to the same
       * implementation.
       */
      'sonarjs/no-duplicated-branches': 'error',
      /**
       * Disallow to use equality operators in "for" loop termination
       * conditions.
       */
      'sonarjs/no-equals-in-for-termination': 'error',
      /**
       * Disallow gratuitous expressions.
       */
      'sonarjs/no-gratuitous-expressions': 'error',
      /**
       * Disallow to add identical expressions.
       */
      'sonarjs/no-identical-expressions': 'error',
      /**
       * Disallow to add identical functions.
       */
      'sonarjs/no-identical-functions': 'error',
      /**
       * Disallow to add empty exception handlers.
       */
      'sonarjs/no-ignored-exceptions': 'error',
      /**
       * Disallow to add functions that doesn't have no side effects.
       */
      'sonarjs/no-ignored-return': 'error',
      /**
       * Disallow redundant boolean check.
       */
      'sonarjs/no-redundant-boolean': 'error',
      /**
       * Conditionals should start on new lines.
       */
      'sonarjs/no-same-line-conditional': 'error',
      /**
       * Allow to use switch statements if it has at least 3 `case` clauses.
       */
      'sonarjs/no-small-switch': 'error',
      /**
       * Local variables should not be declared and then immediately returned or
       * thrown.
       */
      'sonarjs/prefer-immediate-return': 'error',
      /**
       * Prefer to use shorthand syntax for promises.
       */
      'sonarjs/prefer-promise-shorthand': 'error',
      /**
       * Require to have initial value in array `reduce` method.
       */
      'sonarjs/reduce-initial-value': 'error',

      /**
       * Prefer better DOM traversal APIs.
       */
      'unicorn/better-dom-traversing': 'error',
      /**
       * Enforce a specific parameter name in catch clauses.
       */
      'unicorn/catch-error-name': 'error',
      /**
       * Enforce consistent spelling of compound words in identifiers.
       */
      'unicorn/consistent-compound-words': 'error',
      /**
       * Enforce consistent conditional object spread style.
       */
      'unicorn/consistent-conditional-object-spread': 'error',
      /**
       * Prefer passing `Date` directly to the constructor when cloning.
       */
      'unicorn/consistent-date-clone': 'error',
      /**
       * Use destructured variables over properties.
       */
      'unicorn/consistent-destructuring': 'error',
      /**
       * Prefer consistent types when spreading a ternary in an array literal.
       */
      'unicorn/consistent-empty-array-spread': 'error',
      /**
       * Enforce consistent style for element existence checks with `indexOf()`,
       * `lastIndexOf()`, `findIndex()`, and `findLastIndex()`.
       */
      'unicorn/consistent-existence-index-check': 'error',
      /**
       * Enforce consistent JSON file reads before `JSON.parse()`.
       */
      'unicorn/consistent-json-file-read': 'error',
      /**
       * Enforce consistent style for escaping `${` in template literals.
       */
      'unicorn/consistent-template-literal-escape': 'error',
      /**
       * Enforce consistent labels on tuple type elements.
       */
      'unicorn/consistent-tuple-labels': 'error',
      /**
       * Enforce correct `Error` subclassing.
       */
      'unicorn/custom-error-definition': 'error',
      /**
       * Prefer using `.dataset` on DOM elements over calling attribute methods.
       */
      'unicorn/dom-node-dataset': 'error',
      /**
       * Enforce passing a `message` value when creating a built-in error.
       */
      'unicorn/error-message': 'error',
      /**
       * Require escape sequences to use uppercase values.
       */
      'unicorn/escape-case': 'error',
      /**
       * Enforce explicitly comparing the `length` or `size` property of a
       * value.
       */
      'unicorn/explicit-length-check': 'error',
      /**
       * Enforce explicit `delay` argument for `setTimeout()` and
       * `setInterval()`.
       */
      'unicorn/explicit-timer-delay': ['error', 'always'],
      /**
       * Enforce kebab case style for filenames.
       */
      'unicorn/filename-case': [
        'error',
        {
          cases: {
            kebabCase: true,
            pascalCase: true,
          },
        },
      ],
      /**
       * Enforce a consistent style for optional loop sources.
       */
      'unicorn/iteration-fallback-style': ['error', 'guard'],
      /**
       * Enforce replacements for variable, property, and filenames.
       */
      'unicorn/name-replacements': [
        'error',
        {
          allowList: {
            attrs: true,
            env: config.astro,
            i: true,
            Props: true,
            props: true,
            rel: (['astro', 'react', 'svelte', 'vue'] as const).some(
              configName => config[configName],
            ),
            Var: true,
            var: true,
          },
        },
      ],
      /**
       * Enforce the use of `new` for all builtins, except `String`, `Number`,
       * `Boolean`, `Symbol` and `BigInt`.
       */
      'unicorn/new-for-builtins': 'error',
      /**
       * Disallow bitwise operators where a logical operator was likely
       * intended.
       */
      'unicorn/no-accidental-bitwise-operator': 'error',
      /**
       * Disallow array accumulation with `Array#concat()` in loops.
       */
      'unicorn/no-array-concat-in-loop': 'error',
      /**
       * Disallow using reference values as `Array#fill()` values.
       */
      'unicorn/no-array-fill-with-reference-type': 'error',
      /**
       * Disallow `.fill()` after `Array.from({length: …})`.
       */
      'unicorn/no-array-from-fill': 'error',
      /**
       * Disallow using the `this` argument in array methods.
       */
      'unicorn/no-array-method-this-argument': 'error',
      /**
       * Prefer `Array#toReversed()` over `Array#reverse()`.
       */
      'unicorn/no-array-reverse': 'error',
      /**
       * Prefer `Array#toSorted()` over `Array#sort()`.
       */
      'unicorn/no-array-sort': 'error',
      /**
       * Disallow sorting arrays to get the minimum or maximum value.
       */
      'unicorn/no-array-sort-for-min-max': 'error',
      /**
       * Prefer `Array#toSpliced()` over `Array#splice()`.
       */
      'unicorn/no-array-splice': 'error',
      /**
       * Disallow async functions as `Promise#finally()` callbacks.
       */
      'unicorn/no-async-promise-finally': 'error',
      /**
       * Disallow using `await` in Promise method parameters.
       */
      'unicorn/no-await-in-promise-methods': 'error',
      /**
       * Disallow unnecessary `Blob` to `File` conversion.
       */
      'unicorn/no-blob-to-file': 'error',
      /**
       * Disallow boolean-returning sort comparators.
       */
      'unicorn/no-boolean-sort-comparator': 'error',
      /**
       * Disallow chained comparisons such as `a < b < c`.
       */
      'unicorn/no-chained-comparison': 'error',
      /**
       * Disallow accessing `Map`, `Set`, `WeakMap`, and `WeakSet` entries with
       * bracket notation.
       */
      'unicorn/no-collection-bracket-access': 'error',
      /**
       * Disallow dynamic object property existence checks.
       */
      'unicorn/no-computed-property-existence-check': 'error',
      /**
       * Disallow confusing uses of `Array#{splice,toSpliced}()`.
       */
      'unicorn/no-confusing-array-splice': 'error',
      /**
       * Disallow confusing uses of `Array#with()`.
       */
      'unicorn/no-confusing-array-with': 'error',
      /**
       * Disallow declarations before conditional early exits when they are only
       * used after the exit.
       */
      'unicorn/no-declarations-before-early-exit': 'error',
      /**
       * Disallow two comparisons of the same operands that can be combined into
       * one.
       */
      'unicorn/no-double-comparison': 'error',
      /**
       * Disallow duplicate adjacent branches in if chains.
       */
      'unicorn/no-duplicate-if-branches': 'error',
      /**
       * Disallow adjacent duplicate operands in logical expressions.
       */
      'unicorn/no-duplicate-logical-operands': 'error',
      /**
       * Disallow `.map()` and `.filter()` in `for…of` and for `await…of` loop
       * headers.
       */
      'unicorn/no-duplicate-loops': 'error',
      /**
       * Disallow duplicate values in `Set` constructor array literals.
       */
      'unicorn/no-duplicate-set-values': 'error',
      /**
       * Disallow assigning to built-in error properties.
       */
      'unicorn/no-error-property-assignment': 'error',
      /**
       * Disallow exports in scripts.
       */
      'unicorn/no-exports-in-scripts': 'error',
      /**
       * Prefer `for…of` over the `forEach` method.
       */
      'unicorn/no-for-each': 'error',
      /**
       * Disallow to use `for` loop.
       */
      'unicorn/no-for-loop': 'error',
      /**
       * Disallow immediate mutation after variable assignment.
       */
      'unicorn/no-immediate-mutation': [
        'error',
        {
          checkConditionals: false,
        },
      ],
      /**
       * Disallow impossible comparisons against `.length` or `.size`.
       */
      'unicorn/no-impossible-length-comparison': 'error',
      /**
       * Disallow class accessors that hide an inherited getter or setter.
       */
      'unicorn/no-incomplete-accessor-override': 'error',
      /**
       * Disallow incorrect `querySelector()` and `querySelectorAll()` usage.
       */
      'unicorn/no-incorrect-query-selector': 'error',
      /**
       * Require `Array.isArray()` instead of `instanceof Array`.
       */
      'unicorn/no-instanceof-builtins': 'error',
      /**
       * Disallow calling functions and constructors with an invalid number of
       * arguments.
       */
      'unicorn/no-invalid-argument-count': 'error',
      /**
       * Disallow invalid values for HTML boolean attributes.
       */
      'unicorn/no-invalid-boolean-attribute-value': 'error',
      /**
       * Disallow comparing a single character from a string to a
       * multi-character string.
       */
      'unicorn/no-invalid-character-comparison': 'error',
      /**
       * Disallow invalid DOM tokens.
       */
      'unicorn/no-invalid-dom-token': 'error',
      /**
       * Disallow invalid options in `fetch()` and `new Request()`.
       */
      'unicorn/no-invalid-fetch-options': 'error',
      /**
       * Disallow invalid or ignored Intl options.
       */
      'unicorn/no-invalid-intl-options': 'error',
      /**
       * Disallow invalid property descriptors.
       */
      'unicorn/no-invalid-property-descriptor': 'error',
      /**
       * Prevent calling `EventTarget#removeEventListener()` with the result of
       * an expression.
       */
      'unicorn/no-invalid-remove-event-listener': 'error',
      /**
       * Disallow invalid options in new `Response()`, `Response.json()`, and
       * `Response.redirect()`.
       */
      'unicorn/no-invalid-response-options': 'error',
      /**
       * Disallow invalid arguments to `CSSStyleDeclaration#setProperty()`.
       */
      'unicorn/no-invalid-style-set-property': 'error',
      /**
       * Disallow statically known invalid Temporal arithmetic.
       */
      'unicorn/no-invalid-temporal-arithmetic': 'error',
      /**
       * Disallow invalid protocol strings in comparisons with `URL#protocol`.
       */
      'unicorn/no-invalid-url-protocol-comparison': 'error',
      /**
       * Disallow accessing `event.currentTarget` after the synchronous event
       * dispatch has finished.
       */
      'unicorn/no-late-current-target-access': 'error',
      /**
       * Disallow event-control method calls after the synchronous event
       * dispatch has finished.
       */
      'unicorn/no-late-event-control': 'error',
      /**
       * Disallow mutating a loop iterable during iteration.
       */
      'unicorn/no-loop-iterable-mutation': 'error',
      /**
       * Require names for numeric escape sequences in strings and JSX.
       */
      'unicorn/no-magic-escape-sequences': 'error',
      /**
       * Disallow misrefactored compound assignments where the target is
       * duplicated in the right-hand side.
       */
      'unicorn/no-misrefactored-assignment': 'error',
      /**
       * Disallow calling Promise executor resolver functions more than once on
       * the same execution path.
       */
      'unicorn/no-multiple-promise-resolver-calls': 'error',
      /**
       * Disallow named usage of default import and export.
       */
      'unicorn/no-named-default': 'error',
      /**
       * Disallow negated array predicate calls.
       */
      'unicorn/no-negated-array-predicate': 'error',
      /**
       * Disallow negated comparisons.
       */
      'unicorn/no-negated-comparison': 'error',
      /**
       * Disallow negated conditions.
       */
      'unicorn/no-negated-condition': 'error',
      /**
       * Disallow negated expression in equality check.
       */
      'unicorn/no-negation-in-equality-check': 'error',
      /**
       * Disallow `new Array()`.
       */
      'unicorn/no-new-array': 'error',
      /**
       * Enforce the use of `Buffer.from()` and `Buffer.alloc()` instead of the
       * deprecated `new Buffer()`.
       */
      'unicorn/no-new-buffer': 'error',
      /**
       * Disallow `Object` methods with `Map` or `Set`.
       */
      'unicorn/no-object-methods-with-collections': 'error',
      /**
       * Disallow ineffective `preventDefault()` calls in passive event
       * listeners.
       */
      'unicorn/no-prevent-default-in-passive-listener': 'error',
      /**
       * Disallow `process.exit()`.
       */
      'unicorn/no-process-exit': 'error',
      /**
       * Disallow comparisons made redundant by an equality check in the same
       * logical AND.
       */
      'unicorn/no-redundant-comparison': 'error',
      /**
       * Disallow using the return value of `Array#push()` and
       * `Array#unshift()`.
       */
      'unicorn/no-return-array-push': 'error',
      /**
       * Disallow selector syntax in DOM names.
       */
      'unicorn/no-selector-as-dom-name': 'error',
      /**
       * Disallow passing single-element arrays to `Promise` methods.
       */
      'unicorn/no-single-promise-in-promise-methods': 'error',
      /**
       * Prefer comparing values directly over subtracting and comparing to `0`.
       */
      'unicorn/no-subtraction-comparison': 'error',
      /**
       * Disallow assigning `this` to a variable.
       */
      'unicorn/no-this-assignment': 'error',
      /**
       * Disallow comparing `undefined` using `typeof`.
       */
      'unicorn/no-typeof-undefined': 'error',
      /**
       * Require class members to be declared.
       */
      'unicorn/no-undeclared-class-members': 'error',
      /**
       * Disallow using `1` as the depth argument of `Array#flat()`.
       */
      'unicorn/no-unnecessary-array-flat-depth': 'error',
      /**
       * Disallow using `.length` or `Infinity` as the deleteCount or skipCount
       * argument of `Array#{splice,toSpliced}()`.
       */
      'unicorn/no-unnecessary-array-splice-count': 'error',
      /**
       * Disallow awaiting non-promise values.
       */
      'unicorn/no-unnecessary-await': 'error',
      /**
       * Disallow unnecessary comparisons against boolean literals.
       */
      'unicorn/no-unnecessary-boolean-comparison': 'error',
      /**
       * Disallow unnecessary options in `fetch()` and `new Request()`.
       */
      'unicorn/no-unnecessary-fetch-options': 'error',
      /**
       * Disallow unnecessary `globalThis` references.
       */
      'unicorn/no-unnecessary-global-this': 'error',
      /**
       * Disallow unnecessary nested ternary expressions.
       */
      'unicorn/no-unnecessary-nested-ternary': 'error',
      /**
       * Disallow parameters that receive the same value at every call.
       */
      'unicorn/no-unnecessary-parameters': 'error',
      /**
       * Disallow using `.length` or `Infinity` as the end argument of
       * `{Array,String,TypedArray}#slice()`.
       */
      'unicorn/no-unnecessary-slice-end': 'error',
      /**
       * Disallow `Array#splice()` when simpler alternatives exist.
       */
      'unicorn/no-unnecessary-splice': 'error',
      /**
       * Disallow `String#trim()` before `String#startsWith()` or
       * `String#endsWith()`.
       */
      'unicorn/no-unnecessary-string-trim': 'error',
      /**
       * Disallow unreadable array destructuring.
       */
      'unicorn/no-unreadable-array-destructuring': [
        'error',
        {
          maximumIgnoredElements: 3,
        },
      ],
      /**
       * Disallow unreadable iterable expressions in `for…of` and for `await…of`
       * loop headers.
       */
      'unicorn/no-unreadable-for-of-expression': 'error',
      /**
       * Disallow unreadable IIFEs.
       */
      'unicorn/no-unreadable-iife': 'error',
      /**
       * Disallow unreadable `new` expressions.
       */
      'unicorn/no-unreadable-new-expression': 'error',
      /**
       * Disallow unreadable object destructuring.
       */
      'unicorn/no-unreadable-object-destructuring': 'error',
      /**
       * Prevent unsafe use of ArrayBuffer view `.buffer`.
       */
      'unicorn/no-unsafe-buffer-conversion': 'error',
      /**
       * Disallow unsafe DOM HTML APIs.
       */
      'unicorn/no-unsafe-dom-html': 'error',
      /**
       * Disallow known values that JSON serialization cannot represent
       * faithfully.
       */
      'unicorn/no-unsafe-json-serialization': 'error',
      /**
       * Disallow reading `.value` from `Promise.allSettled()` results without a
       * fulfilled status guard.
       */
      'unicorn/no-unsafe-promise-all-settled-values': 'error',
      /**
       * Disallow discarding lazy iterator helpers.
       */
      'unicorn/no-unused-iterator-helper': 'error',
      /**
       * Disallow unused object properties.
       */
      'unicorn/no-unused-properties': 'error',
      /**
       * Disallow passing full URLs to `URLSearchParams`.
       */
      'unicorn/no-url-in-search-params': 'error',
      /**
       * Disallow unnecessary `Boolean()` casts in array predicate callbacks.
       */
      'unicorn/no-useless-boolean-cast': 'error',
      /**
       * Disallow useless type coercions of values that are already of the
       * target type.
       */
      'unicorn/no-useless-coercion': 'error',
      /**
       * Disallow useless values or fallbacks in `Set`, `Map`, `WeakSet`, or
       * `WeakMap`.
       */
      'unicorn/no-useless-collection-argument': 'error',
      /**
       * Disallow useless concatenation of literals.
       */
      'unicorn/no-useless-concat': 'error',
      /**
       * Disallow useless `continue` statements.
       */
      'unicorn/no-useless-continue': 'error',
      /**
       * Disallow unnecessary existence checks before deletion.
       */
      'unicorn/no-useless-delete-check': 'error',
      /**
       * Disallow `else` after a statement that exits.
       */
      'unicorn/no-useless-else': 'error',
      /**
       * Disallow useless fallback when spreading in object literals.
       */
      'unicorn/no-useless-fallback-in-spread': 'error',
      /**
       * Disallow unnecessary `.toArray()` on iterators.
       */
      'unicorn/no-useless-iterator-to-array': 'error',
      /**
       * Disallow useless array length check.
       */
      'unicorn/no-useless-length-check': 'error',
      /**
       * Disallow unnecessary operands in logical expressions involving boolean
       * literals.
       */
      'unicorn/no-useless-logical-operand': 'error',
      /**
       * Disallow returning/yielding `Promise.resolve/reject()` in async
       * functions or promise callbacks.
       */
      'unicorn/no-useless-promise-resolve-reject': 'error',
      /**
       * Disallow redundant re-exports.
       */
      'unicorn/no-useless-re-export': 'error',
      /**
       * Disallow simple recursive function calls that can be replaced with a
       * loop.
       */
      'unicorn/no-useless-recursion': 'error',
      /**
       * Disallow unnecessary `Set` construction around `Set` methods.
       */
      'unicorn/no-useless-set-construction': 'error',
      /**
       * Disallow unnecessary spread.
       */
      'unicorn/no-useless-spread': 'error',
      /**
       * Disallow useless case in switch statements.
       */
      'unicorn/no-useless-switch-case': 'error',
      /**
       * Disallow useless template literal expressions.
       */
      'unicorn/no-useless-template-literals': 'error',
      /**
       * Disallow useless undefined.
       */
      'unicorn/no-useless-undefined': [
        'error',
        {
          checkArguments: false,
        },
      ],
      /**
       * Disallow the bitwise XOR operator where exponentiation was likely
       * intended.
       */
      'unicorn/no-xor-as-exponentiation': 'error',
      /**
       * Disallow number literals with zero fractions or dangling dots.
       */
      'unicorn/no-zero-fractions': ['error'],
      /**
       * Enforce the style of numeric separators by correctly grouping digits.
       */
      'unicorn/numeric-separators-style': [
        'error',
        {
          onlyIfContainsSeparator: true,
        },
      ],
      /**
       * Prefer `AbortSignal.any()` over manually forwarding abort events
       * between signals.
       */
      'unicorn/prefer-abort-signal-any': 'error',
      /**
       * Prefer `AbortSignal.timeout()` over manually aborting an
       * `AbortController` with `setTimeout()`.
       */
      'unicorn/prefer-abort-signal-timeout': 'error',
      /**
       * Prefer `.addEventListener()` and `.removeEventListener()` over
       * `on`-functions.
       */
      'unicorn/prefer-add-event-listener': 'error',
      /**
       * Prefer an options object over a boolean in `.addEventListener()`.
       */
      'unicorn/prefer-add-event-listener-options': 'error',
      /**
       * Prefer `AggregateError` when throwing collected errors.
       */
      'unicorn/prefer-aggregate-error': 'error',
      /**
       * Prefer `.find(…)` and `.findLast(…)` over the first or last element
       * from `.filter(…)`.
       */
      'unicorn/prefer-array-find': 'error',
      /**
       * Prefer `Array#flat()` over legacy techniques to flatten arrays.
       */
      'unicorn/prefer-array-flat': 'error',
      /**
       * Prefer `.flatMap(…)` over `.map(…).flat()`.
       */
      'unicorn/prefer-array-flat-map': 'error',
      /**
       * Prefer `Array.fromAsync()` over array accumulation loops.
       */
      'unicorn/prefer-array-from-async': 'error',
      /**
       * Prefer using the `Array.from()` mapping function argument.
       */
      'unicorn/prefer-array-from-map': 'error',
      /**
       * Prefer `Array.from({length}, …)` when creating range arrays.
       */
      'unicorn/prefer-array-from-range': 'error',
      /**
       * Prefer `Array#{indexOf,lastIndexOf}()` over
       * `Array#{findIndex,findLastIndex}()` when looking for the index of an
       * item.
       */
      'unicorn/prefer-array-index-of': 'error',
      /**
       * Prefer iterating an array directly or with `Array#keys()` over
       * `Array#entries()` when the index or value is unused.
       */
      'unicorn/prefer-array-iterable-methods': 'error',
      /**
       * Prefer last-oriented array methods over `Array#reverse()` or
       * `Array#toReversed()` followed by a method.
       */
      'unicorn/prefer-array-last-methods': 'error',
      /**
       * Prefer `Array#slice()` over `Array#splice()` when reading from the
       * returned array.
       */
      'unicorn/prefer-array-slice': 'error',
      /**
       * Prefer `.some(…)` over `.filter(…).length` check and
       * `.{find,findLast}(…)`.
       */
      'unicorn/prefer-array-some': 'error',
      /**
       * Prefer `.at()` method for index access.
       */
      'unicorn/prefer-at': 'error',
      /**
       * Prefer `await` over promise chaining.
       */
      'unicorn/prefer-await': 'error',
      /**
       * Prefer `BigInt` literals over the constructor.
       */
      'unicorn/prefer-bigint-literals': 'error',
      /**
       * Prefer `Blob#arrayBuffer()` over `FileReader#readAsArrayBuffer(…)` and
       * `Blob#text()` over `FileReader#readAsText(…)`.
       */
      'unicorn/prefer-blob-reading-methods': 'error',
      /**
       * Prefer block statements over IIFEs used only for scoping.
       */
      'unicorn/prefer-block-statement-over-iife': 'error',
      /**
       * Prefer directly returning boolean expressions over `if` statements.
       */
      'unicorn/prefer-boolean-return': 'error',
      /**
       * Prefer class field declarations over `this` assignments in
       * constructors.
       */
      'unicorn/prefer-class-fields': 'error',
      /**
       * Prefer using `Element#classList.toggle()` to toggle class names.
       */
      'unicorn/prefer-classlist-toggle': 'error',
      /**
       * Prefer `Date.now()` to get the number of milliseconds since the Unix
       * Epoch.
       */
      'unicorn/prefer-date-now': 'error',
      /**
       * Prefer default parameters over reassignment.
       */
      'unicorn/prefer-default-parameters': 'error',
      /**
       * Prefer direct iteration over default iterator method calls.
       */
      'unicorn/prefer-direct-iteration': 'error',
      /**
       * Prefer `Node#append()` over `Node#appendChild()`.
       */
      'unicorn/prefer-dom-node-append': 'error',
      /**
       * Prefer `.getHTML()` and `.setHTML()` over `.innerHTML`.
       */
      'unicorn/prefer-dom-node-html-methods': 'error',
      /**
       * Prefer `childNode.remove()` over `parentNode.removeChild(childNode)`.
       */
      'unicorn/prefer-dom-node-remove': 'error',
      /**
       * Prefer `.replaceChildren()` when emptying DOM children.
       */
      'unicorn/prefer-dom-node-replace-children': 'error',
      /**
       * Prefer `.textContent` over `.innerText`.
       */
      'unicorn/prefer-dom-node-text-content': 'error',
      /**
       * Prefer `else if` over adjacent `if` statements with related conditions.
       */
      'unicorn/prefer-else-if': 'error',
      /**
       * Prefer `Error.isError()` when checking for errors.
       */
      'unicorn/prefer-error-is-error': 'error',
      /**
       * Prefer escape sequences for irregular whitespace characters.
       */
      'unicorn/prefer-escaped-irregular-whitespace': 'error',
      /**
       * Prefer `EventTarget` over `EventEmitter`.
       */
      'unicorn/prefer-event-target': 'error',
      /**
       * Prefer `export…from` when re-exporting.
       */
      'unicorn/prefer-export-from': 'error',
      /**
       * Prefer `.getOrInsertComputed()` when the default value has side
       * effects.
       */
      'unicorn/prefer-get-or-insert-computed': 'error',
      /**
       * Prefer `globalThis` over `window`, `self`, and `global`.
       */
      'unicorn/prefer-global-this': 'error',
      /**
       * Prefer `Object.groupBy()` or `Map.groupBy()` over manual grouping.
       */
      'unicorn/prefer-group-by': 'error',
      /**
       * Prefer `.has()` when checking existence.
       */
      'unicorn/prefer-has-check': 'error',
      /**
       * Prefer moving code shared by all branches of an `if` statement out of
       * the branches.
       */
      'unicorn/prefer-hoisting-branch-code': 'error',
      /**
       * Prefer `import.meta.{dirname,filename}` over legacy techniques for
       * getting file paths.
       */
      'unicorn/prefer-import-meta-properties': 'error',
      /**
       * Prefer `.includes()` over `.indexOf()` and `Array#some()` when checking
       * for existence or non-existence.
       */
      'unicorn/prefer-includes': 'error',
      /**
       * Prefer `.includes()` over repeated equality comparisons.
       */
      'unicorn/prefer-includes-over-repeated-comparisons': 'error',
      /**
       * Prefer passing iterables directly to constructors instead of filling
       * empty collections.
       */
      'unicorn/prefer-iterable-in-constructor': 'error',
      /**
       * Prefer `Iterator.concat(…)` over temporary spread arrays.
       */
      'unicorn/prefer-iterator-concat': 'error',
      /**
       * Prefer iterator helpers over temporary arrays from iterators.
       */
      'unicorn/prefer-iterator-helpers': 'error',
      /**
       * Prefer `Iterator#toArray()` over temporary arrays from iterator
       * spreads.
       */
      'unicorn/prefer-iterator-to-array': 'error',
      /**
       * Prefer JSON imports over reading and parsing JSON files.
       */
      'unicorn/prefer-json-import': 'error',
      /**
       * Prefer `KeyboardEvent#key` over `KeyboardEvent#keyCode`.
       */
      'unicorn/prefer-keyboard-event-key': 'error',
      /**
       * Prefer literal printable ASCII characters over escape sequences.
       */
      'unicorn/prefer-literal-ascii': 'error',
      /**
       * Prefer `location.assign()` over assigning to `location.href`.
       */
      'unicorn/prefer-location-assign': 'error',
      /**
       * Prefer using a logical operator over a ternary.
       */
      'unicorn/prefer-logical-operator-over-ternary': 'error',
      /**
       * Prefer `new Map()` over `Object.fromEntries()` when using the result as
       * a map.
       */
      'unicorn/prefer-map-from-entries': 'error',
      /**
       * Prefer `Math.abs()` over manual absolute value expressions and
       * symmetric range checks.
       */
      'unicorn/prefer-math-abs': 'error',
      /**
       * Prefer `Math` constants over their approximate numeric values.
       */
      'unicorn/prefer-math-constants': 'error',
      /**
       * Prefer `Math.min()` and `Math.max()` over ternaries for simple
       * comparisons.
       */
      'unicorn/prefer-math-min-max': 'error',
      /**
       * Prefer moving ternaries into the minimal varying part of an expression.
       */
      'unicorn/prefer-minimal-ternary': 'error',
      /**
       * Prefer `.before()` over `.insertBefore()`, `.replaceWith()` over
       * `.replaceChild()`, prefer one of `.before()`, `.after()`, `.append()`
       * or `.prepend()` over `insertAdjacentText()` and
       * `insertAdjacentElement()`.
       */
      'unicorn/prefer-modern-dom-apis': 'error',
      /**
       * Prefer modern `Math` APIs over legacy patterns.
       */
      'unicorn/prefer-modern-math-apis': 'error',
      /**
       * Prefer named character references over numeric references.
       */
      'unicorn/prefer-named-character-references': 'error',
      /**
       * Prefer using `String`, `Number`, `BigInt`, `Boolean`, and `Symbol`
       * directly.
       */
      'unicorn/prefer-native-coercion-functions': 'error',
      /**
       * Prefer negative index over `.length - index` when possible.
       */
      'unicorn/prefer-negative-index': 'error',
      /**
       * Prefer `Number.isSafeInteger()` over integer checks.
       */
      'unicorn/prefer-number-is-safe-integer': 'error',
      /**
       * Prefer `Number` static properties over global ones.
       */
      'unicorn/prefer-number-properties': 'error',
      /**
       * Prefer `Object.defineProperties()` over multiple
       * `Object.defineProperty()` calls.
       */
      'unicorn/prefer-object-define-properties': 'error',
      /**
       * Prefer object destructuring defaults over default object literals with
       * spread.
       */
      'unicorn/prefer-object-destructuring-defaults': 'error',
      /**
       * Prefer using `Object.fromEntries(…)` to transform a list of key-value
       * pairs into an object.
       */
      'unicorn/prefer-object-from-entries': 'error',
      /**
       * Prefer the most specific Object iterable method.
       */
      'unicorn/prefer-object-iterable-methods': 'error',
      /**
       * Prefer observer APIs over resize and scroll listeners with layout
       * reads.
       */
      'unicorn/prefer-observer-apis': 'error',
      /**
       * Prefer an options object over optional positional parameters.
       */
      'unicorn/prefer-options-parameter': 'error',
      /**
       * Prefer `Promise.try()` over promise-wrapping boilerplate.
       */
      'unicorn/prefer-promise-try': 'error',
      /**
       * Prefer `Promise.withResolvers()` when extracting resolver functions
       * from `new Promise()`.
       */
      'unicorn/prefer-promise-with-resolvers': 'error',
      /**
       * Prefer `.querySelector()` over `.getElementById()`,
       * `.querySelectorAll()` over `.getElementsByClassName()` and
       * `.getElementsByTagName()` and `.getElementsByName()`.
       */
      'unicorn/prefer-query-selector': 'error',
      /**
       * Prefer `RegExp.escape()` for escaping strings to use in regular
       * expressions.
       */
      'unicorn/prefer-regexp-escape': 'error',
      /**
       * Prefer `RegExp#exec()` over `String#match()` for non-global regular
       * expressions.
       */
      'unicorn/prefer-regexp-exec': 'error',
      /**
       * Prefer `RegExp#test()` over `String#match()` and `RegExp#exec()`.
       */
      'unicorn/prefer-regexp-test': 'error',
      /**
       * Prefer `Response.json()` over `new Response(JSON.stringify())`.
       */
      'unicorn/prefer-response-static-json': 'error',
      /**
       * Prefer `:scope` when using element query selector methods.
       */
      'unicorn/prefer-scoped-selector': 'error',
      /**
       * Prefer `Set#has()` over `Array#includes()` when checking for existence
       * or non-existence.
       */
      'unicorn/prefer-set-has': 'error',
      /**
       * Prefer `Set` methods for Set operations.
       */
      'unicorn/prefer-set-methods': 'error',
      /**
       * Prefer using `Set#size` instead of `Array#length`.
       */
      'unicorn/prefer-set-size': 'error',
      /**
       * Prefer shorter alternatives to Unicode escape sequences.
       */
      'unicorn/prefer-short-escape-sequences': 'error',
      /**
       * Prefer simple conditions first in logical expressions.
       */
      'unicorn/prefer-simple-condition-first': 'error',
      /**
       * Prefer a simple comparison function for `Array#sort()`.
       */
      'unicorn/prefer-simple-sort-comparator': 'error',
      /**
       * Prefer a single `Array#some()` or `Array#every()` with a combined
       * predicate.
       */
      'unicorn/prefer-single-array-predicate': 'error',
      /**
       * Enforce combining multiple `Array#push()`,
       * `Element#classList.{add,remove}()`, and `importScripts()` into one
       * call.
       */
      'unicorn/prefer-single-call': 'error',
      /**
       * Prefer a single object destructuring declaration per local const
       * source.
       */
      'unicorn/prefer-single-object-destructuring': 'error',
      /**
       * Enforce combining multiple single-character replacements into a single
       * `String#replaceAll()` with a regular expression.
       */
      'unicorn/prefer-single-replace': 'error',
      /**
       * Prefer declaring variables in the smallest possible scope.
       */
      'unicorn/prefer-smaller-scope': 'error',
      /**
       * Prefer `String#split()` with a limit.
       */
      'unicorn/prefer-split-limit': 'error',
      /**
       * Prefer the spread operator over `Array.from(…)`, `Array#concat(…)`,
       * `Array#{slice,toSpliced}()` and `String#split('')`.
       */
      'unicorn/prefer-spread': 'error',
      /**
       * Prefer `String()` for decimal string conversion of numbers.
       */
      'unicorn/prefer-string-coercion': 'error',
      /**
       * Prefer `String#matchAll()` over `RegExp#exec()` loops.
       */
      'unicorn/prefer-string-match-all': 'error',
      /**
       * Prefer `String#padStart()` and `String#padEnd()` over manual string
       * padding.
       */
      'unicorn/prefer-string-pad-start-end': 'error',
      /**
       * Prefer using the `String.raw` tag to avoid escaping `\`.
       */
      'unicorn/prefer-string-raw': 'error',
      /**
       * Prefer `String#repeat()` for repeated whitespace.
       */
      'unicorn/prefer-string-repeat': 'error',
      /**
       * Prefer `String#replaceAll()` over regex searches with the global flag.
       */
      'unicorn/prefer-string-replace-all': 'error',
      /**
       * Prefer `String#slice()` over `String#substr()` and
       * `String#substring()`.
       */
      'unicorn/prefer-string-slice': 'error',
      /**
       * Prefer `String#startsWith()` & `String#endsWith()` over
       * `RegExp#test()`.
       */
      'unicorn/prefer-string-starts-ends-with': 'error',
      /**
       * Prefer `String#trimStart()` / `String#trimEnd()` over
       * `String#trimLeft()` / `String#trimRight()`.
       */
      'unicorn/prefer-string-trim-start-end': 'error',
      /**
       * Prefer using `structuredClone` to create a deep clone.
       */
      'unicorn/prefer-structured-clone': 'error',
      /**
       * Prefer `switch` over multiple `else-if`.
       */
      'unicorn/prefer-switch': [
        'error',
        {
          minimumCases: 3,
        },
      ],
      /**
       * Prefer `Temporal` over `Date`.
       */
      'unicorn/prefer-temporal': 'error',
      /**
       * Prefer direct Temporal conversion methods.
       */
      'unicorn/prefer-temporal-conversion': 'error',
      /**
       * Prefer using `Element#toggleAttribute()` to toggle attributes.
       */
      'unicorn/prefer-toggle-attribute': 'error',
      /**
       * Prefer top-level await over top-level promises and async function
       * calls.
       */
      'unicorn/prefer-top-level-await': 'error',
      /**
       * Enforce throwing `TypeError` in type checking conditions.
       */
      'unicorn/prefer-type-error': 'error',
      /**
       * Prefer `Uint8Array#toBase64()` and `Uint8Array.fromBase64()` over
       * `atob()`, `btoa()`, and `Buffer` base64 conversions.
       */
      'unicorn/prefer-uint8array-base64': 'error',
      /**
       * Prefer the unary minus operator over multiplying or dividing by `-1`.
       */
      'unicorn/prefer-unary-minus': 'error',
      /**
       * Prefer Unicode code point escapes over legacy escape sequences.
       */
      'unicorn/prefer-unicode-code-point-escapes': 'error',
      /**
       * Prefer `URL.canParse()` over constructing a URL in a try/catch for
       * validation.
       */
      'unicorn/prefer-url-can-parse': 'error',
      /**
       * Prefer `URL#href` over stringifying a URL.
       */
      'unicorn/prefer-url-href': 'error',
      /**
       * Prefer `URLSearchParams` over manually splitting query strings.
       */
      'unicorn/prefer-url-search-parameters': 'error',
      /**
       * Prefer putting the condition in the while statement.
       */
      'unicorn/prefer-while-loop-condition': 'error',
      /**
       * Enforce using the separator argument with `Array#join()`.
       */
      'unicorn/require-array-join-separator': 'error',
      /**
       * Require `CSS.escape()` for interpolated values in CSS selectors.
       */
      'unicorn/require-css-escape': 'error',
      /**
       * Require non-empty module attributes for imports and exports.
       */
      'unicorn/require-module-attributes': 'error',
      /**
       * Require non-empty specifier list in import and export statements.
       */
      'unicorn/require-module-specifiers': 'error',
      /**
       * Enforce using the digits argument with `Number#toFixed()`.
       */
      'unicorn/require-number-to-fixed-digits-argument': 'error',
      /**
       * Require passive event listeners for high-frequency events.
       */
      'unicorn/require-passive-events': 'error',
      /**
       * Require parentheses around complex spread arguments.
       */
      'unicorn/require-spread-parentheses': 'error',
      /**
       * Enforce consistent `break` / `return` / `continue` / `throw` position
       * in case clauses.
       */
      'unicorn/switch-case-break-position': 'error',
      /**
       * Fix whitespace-insensitive template indentation.
       */
      'unicorn/template-indent': 'error',
      /**
       * Enforce consistent case for text encoding identifiers.
       */
      'unicorn/text-encoding-identifier-case': 'error',
      /**
       * Require `new` when creating an error.
       */
      'unicorn/throw-new-error': 'error',
    },

    settings: {
      jsdoc: {
        mode: 'jsdoc',
      },
    },
  }
}

/**
 * Collects export names that runtimes and frameworks require a module to use,
 * whatever its filename.
 *
 * @param config - Enabled config options.
 * @returns Sorted names without duplicates.
 */
function getDictatedExportNames(config: ConfigOptions): string[] {
  /**
   * HTTP method handlers of Astro, Next.js and SvelteKit endpoints and Vercel
   * functions.
   */
  let names = [
    'DELETE',
    'GET',
    'HEAD',
    'OPTIONS',
    'PATCH',
    'POST',
    'PUT',
    'QUERY',
  ]

  if (config.node) {
    names.push(
      /**
       * Module customization hooks for `module.register()`.
       */
      'initialize',
      'load',
      'resolve',
      /**
       * Global setup and teardown of `node --test`.
       */
      'globalSetup',
      'globalTeardown',
      /**
       * Entry points of VS Code extensions.
       */
      'activate',
      'deactivate',
    )
  }

  if (config.astro) {
    names.push(
      'ALL',
      'CONNECT',
      'TRACE',
      'collections',
      'getStaticPaths',
      'onRequest',
      'prerender',
    )
  }

  if (config.qwik) {
    names.push(
      'onDelete',
      'onGet',
      'onHead',
      'onOptions',
      'onPatch',
      'onPost',
      'onPut',
      'onRequest',
    )
  }

  if (config.react) {
    /**
     * Next.js route handlers, instrumentation and MDX components, React Router
     * resource routes and TanStack Router file routes. Constants such as
     * `runtime` next to them need no names.
     */
    names.push(
      'Route',
      'action',
      'generateStaticParams',
      'loader',
      'onRequestError',
      'onRouterTransitionStart',
      'register',
      'useMDXComponents',
    )
  }

  if (config.svelte) {
    /**
     * SvelteKit hooks and parameter matchers. Route files that start with `+`
     * are skipped by the rule itself.
     */
    names.push(
      'handle',
      'handleError',
      'handleFetch',
      'handleValidationError',
      'init',
      'match',
      'reroute',
      'transport',
    )
  }

  if (config.vitest) {
    /**
     * Global setup files of Vitest.
     */
    names.push('setup', 'teardown')
  }

  return [...new Set(names)].toSorted()
}
