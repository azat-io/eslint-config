import type {
  Node as TypeScriptNode,
  TypeChecker,
  Program,
  Type,
} from 'typescript'
import type { TSESTree } from '@typescript-eslint/types'
import type { Scope, Rule } from 'eslint'

/**
 * Syntax whose body or condition may execute repeatedly.
 */
type Repetition =
  | TSESTree.DoWhileStatement
  | TSESTree.ForInStatement
  | TSESTree.ForOfStatement
  | TSESTree.WhileStatement
  | TSESTree.ForStatement
  | FunctionNode

/**
 * The subset of parser services used without requesting a TypeScript program.
 */
interface TypeServices {
  esTreeNodeToTSNodeMap?: {
    get(node: TSESTree.Node): TypeScriptNode | undefined
  }
  program?: Program | null
}

/**
 * Functions whose bodies have an independent execution lifetime.
 */
type FunctionNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression

/**
 * Methods assumed to invoke their first argument for successive items.
 */
let iterationMethods = new Set([
  'findLastIndex',
  'reduceRight',
  'findIndex',
  'findLast',
  'forEach',
  'flatMap',
  'filter',
  'reduce',
  'every',
  'find',
  'some',
  'map',
])

/**
 * String methods that consume a regular expression as their first argument.
 */
let stringMethods = new Set([
  'replaceAll',
  'matchAll',
  'replace',
  'search',
  'match',
  'split',
])

let rule: Rule.RuleModule = {
  create: context => {
    let services = context.sourceCode.parserServices as TypeServices
    let checker = services.program?.getTypeChecker()

    /**
     * Resolves a reference without confusing shadowed names.
     *
     * @param identifier - Reference or declaration to resolve.
     * @returns Its binding, if available.
     */
    function resolve(identifier: TSESTree.Identifier): Scope.Variable | null {
      let scope: Scope.Scope | null = context.sourceCode.getScope(identifier)
      while (scope) {
        let variable = scope.set.get(identifier.name)
        if (variable) {
          return variable
        }
        scope = scope.upper
      }
      return null
    }

    /**
     * Requires the direct global constructor with no observed replacement.
     *
     * @param node - Constructor callee.
     * @returns Whether it refers to the unchanged global RegExp.
     */
    function isConstructor(node: TSESTree.Node): boolean {
      let callee = unwrap(node)
      if (callee.type !== 'Identifier' || callee.name !== 'RegExp') {
        return false
      }
      let variable = resolve(callee)
      if (variable) {
        return (
          variable.defs.length === 0 &&
          variable.references.every(reference => !reference.isWrite())
        )
      }
      let scope = context.sourceCode.getScope(callee)
      while (scope.upper) {
        scope = scope.upper
      }
      return scope.through.every(
        reference =>
          reference.identifier.name !== 'RegExp' || !reference.isWrite(),
      )
    }

    /**
     * Reads one unchanged local initializer that precedes its use.
     *
     * @param identifier - Reference whose initializer is needed.
     * @returns A trustworthy local declaration, or no match.
     */
    function getInitializer(
      identifier: TSESTree.Identifier,
    ): TSESTree.VariableDeclarator | null {
      let variable = resolve(identifier)
      let declaration = variable ? getStableDeclaration(variable) : null
      return (
          declaration?.init && declaration.init.range[1] <= identifier.range[0]
        ) ?
          declaration
        : null
    }

    /**
     * Resolves constant strings without executing code or following cycles.
     *
     * @param node - Pattern or flags expression.
     * @returns Its known string value, or no proof.
     */
    function getString(node: TSESTree.Node): string | null {
      let visited = new Set<Scope.Variable>()
      let value = node
      for (;;) {
        let current = unwrap(value)
        if (current.type === 'Literal' && typeof current.value === 'string') {
          return current.value
        }
        if (
          current.type === 'TemplateLiteral' &&
          current.expressions.length === 0
        ) {
          return current.quasis[0]!.value.cooked
        }
        if (current.type !== 'Identifier') {
          return null
        }
        let variable = resolve(current)
        let declaration = getInitializer(current)
        if (!variable || !declaration?.init || visited.has(variable)) {
          return null
        }
        visited.add(variable)
        value = declaration.init
      }
    }

    /**
     * Establishes a string receiver from stable syntax and direct annotations.
     * Assertions alone do not prove that a custom receiver is a string.
     *
     * @param node - Matching method receiver.
     * @param visited - Bindings already followed through initializers.
     * @returns Whether standard string matching behavior is established.
     */
    function isString(
      node: TSESTree.Node,
      visited = new Set<Scope.Variable>(),
    ): boolean {
      let current = unwrap(node)
      if (
        current.type === 'TemplateLiteral' ||
        (current.type === 'Literal' && typeof current.value === 'string')
      ) {
        return true
      }
      if (current.type !== 'Identifier') {
        return false
      }
      let variable = resolve(current)
      if (variable?.defs.length !== 1 || visited.has(variable)) {
        return false
      }
      let declaration = getInitializer(current)
      if (declaration?.init && declaration.id.type === 'Identifier') {
        visited.add(variable)
        return (
          hasStringAnnotation(declaration.id) ||
          isString(declaration.init, visited)
        )
      }
      return (
        variable.defs[0]?.type === 'Parameter' &&
        variable.references.every(reference => !reference.isWrite()) &&
        variable.identifiers.some(identifier =>
          hasStringAnnotation(identifier as TSESTree.Identifier),
        )
      )
    }

    /**
     * Uses existing type information for receivers that syntax cannot prove. An
     * assertion on the receiver itself is not trusted: the type of the asserted
     * expression decides.
     *
     * @param node - Matching method receiver.
     * @returns Whether the parser's checker types the receiver as a string.
     */
    function hasStringType(node: TSESTree.Node): boolean {
      let typed = services.esTreeNodeToTSNodeMap?.get(unwrap(node))
      return (
        checker !== undefined &&
        typed !== undefined &&
        isStringType(checker.getTypeAtLocation(typed), checker)
      )
    }

    /**
     * Recognizes iteration over a fixed number of items: an array literal
     * without spreads, in place or in an unchanged local binding, or a tuple
     * known to the type checker.
     *
     * @param repetition - Loop or inline callback.
     * @returns Whether the source text bounds its iterations.
     */
    function isBounded(repetition: Repetition): boolean {
      let iterated = getIterated(repetition)
      if (!iterated) {
        return false
      }
      let source = unwrap(iterated)
      let declaration =
        source.type === 'Identifier' ? getInitializer(source) : null
      let value = declaration?.init ? unwrap(declaration.init) : source
      if (value.type === 'ArrayExpression') {
        return value.elements.every(
          element => element?.type !== 'SpreadElement',
        )
      }
      let typed = services.esTreeNodeToTSNodeMap?.get(source)
      return (
        checker !== undefined &&
        typed !== undefined &&
        checker.isTupleType(
          checker.getNonNullableType(checker.getTypeAtLocation(typed)),
        )
      )
    }

    /**
     * Finds repeated execution without crossing independent or deferred bodies.
     * Bounded iteration does not repeat a creation by itself, but its callbacks
     * run in place, so an enclosing loop still repeats them.
     *
     * @param node - Creation whose execution region is needed.
     * @returns Whether a containing loop or inline callback repeats the
     *   creation.
     */
    function repeats(node: TSESTree.Node): boolean {
      let ancestor: TSESTree.Node | undefined = node.parent
      while (ancestor) {
        let repetition = getRepetition(ancestor)
        let bounded = repetition !== null && isBounded(repetition)
        if (repetition && !bounded && isRepeated(node, repetition)) {
          return true
        }
        if (
          (!bounded && isFunction(ancestor)) ||
          ((ancestor.type === 'PropertyDefinition' ||
            ancestor.type === 'AccessorProperty') &&
            !ancestor.static &&
            getChild(node, ancestor) === ancestor.value)
        ) {
          return false
        }
        ancestor = ancestor.parent
      }
      return false
    }

    /**
     * Reads effective flags only for fully known regular expression creations.
     *
     * @param node - Literal or direct constructor expression.
     * @returns Effective flags, or no proof of a static expression.
     */
    function getFlags(node: TSESTree.Node): string | null {
      if (isRegexLiteral(node)) {
        return node.regex.flags
      }
      if (
        (node.type !== 'CallExpression' && node.type !== 'NewExpression') ||
        !isConstructor(node.callee) ||
        node.arguments.length > 2 ||
        node.arguments.some(argument => argument.type === 'SpreadElement')
      ) {
        return null
      }
      let [pattern, flags] = node.arguments
      if (!pattern) {
        return ''
      }
      let source = unwrap(pattern)
      if (!isRegexLiteral(source) && getString(source) === null) {
        return null
      }
      if (flags) {
        return getString(flags)
      }
      return isRegexLiteral(source) ? source.regex.flags : ''
    }

    /**
     * Checks direct matching calls that do not expose the expression's
     * identity.
     *
     * @param node - Creation or reference used by a consumer.
     * @returns Whether the use is an immediate known matching operation.
     */
    function isConsumer(node: TSESTree.Node): boolean {
      let value = getWrapped(node)
      let { parent } = value
      if (parent?.type === 'MemberExpression' && parent.object === value) {
        let method = getProperty(parent)
        let member = getWrapped(parent)
        return (
          (method === 'test' || method === 'exec') &&
          member.parent?.type === 'CallExpression' &&
          member.parent.callee === member
        )
      }
      if (parent?.type !== 'CallExpression' || parent.arguments[0] !== value) {
        return false
      }
      let callee = unwrap(parent.callee)
      if (callee.type !== 'MemberExpression') {
        return false
      }
      let method = getProperty(callee)
      return (
        method !== null &&
        stringMethods.has(method) &&
        (isString(callee.object) || hasStringType(callee.object))
      )
    }

    /**
     * Allows direct matching and local bindings with exclusively matching uses.
     * Unknown, unused, reassigned and escaping bindings are skipped.
     *
     * @param node - Regular expression creation.
     * @returns Whether every use is known to consume it without escaping.
     */
    function hasMatchingUses(node: TSESTree.Node): boolean {
      if (isConsumer(node)) {
        return true
      }
      let value = getWrapped(node)
      let declaration = value.parent
      if (
        declaration?.type !== 'VariableDeclarator' ||
        declaration.init !== value ||
        declaration.id.type !== 'Identifier'
      ) {
        return false
      }
      let variable = resolve(declaration.id)
      if (!variable || getStableDeclaration(variable) !== declaration) {
        return false
      }
      let references = variable.references.filter(
        reference => reference.identifier !== declaration.id,
      )
      return (
        references.length > 0 &&
        references.every(reference => {
          let identifier = reference.identifier as TSESTree.Identifier
          return (
            reference.isRead() &&
            identifier.range[0] >= value.range[1] &&
            isConsumer(identifier)
          )
        })
      )
    }

    return {
      'CallExpression, Literal, NewExpression': (node: unknown) => {
        let creation = node as TSESTree.Node
        let flags = getFlags(creation)
        if (
          flags !== null &&
          !flags.includes('g') &&
          !flags.includes('y') &&
          repeats(creation) &&
          hasMatchingUses(creation)
        ) {
          context.report({ messageId: 'regexpInLoop', loc: creation.loc })
        }
      },
    }
  },
  meta: {
    docs: {
      url: 'https://github.com/azat-io/eslint-config/blob/main/rules/docs/no-regexp-in-loop.md',
      description:
        'Disallow recreating reusable regular expressions inside loops',
    },
    messages: {
      regexpInLoop:
        'This regular expression is recreated on each iteration. Consider creating it once outside the loop.',
    },
    type: 'suggestion',
    schema: [],
  },
}

export default rule

/**
 * Reads strings, string literals, their unions and intersections, and generic
 * strings from existing type information.
 *
 * @param type - Type already known to the parser's checker.
 * @param checker - Existing type checker.
 * @returns Whether every value of the type is a primitive string.
 */
function isStringType(type: Type, checker: TypeChecker): boolean {
  if (type.isTypeParameter()) {
    let constraint = checker.getBaseConstraintOfType(type)
    return constraint !== undefined && isStringType(constraint, checker)
  }
  let value = checker.getNonNullableType(type)
  if (value.isUnion()) {
    return value.types.every(part => isStringType(part, checker))
  }
  if (value.isIntersection()) {
    return value.types.some(part => isStringType(part, checker))
  }
  return value === checker.getStringType() || value.isStringLiteral()
}

/**
 * Rejects ambiguous declarations and all writes except the sole initializer.
 * Hoisted var bindings may be read before a conditional initializer runs.
 *
 * @param variable - Binding to inspect.
 * @returns Its unchanged simple declaration, if one exists.
 */
function getStableDeclaration(
  variable: Scope.Variable,
): TSESTree.VariableDeclarator | null {
  let declaration = variable.defs[0]?.node as TSESTree.Node | undefined
  if (
    variable.defs.length !== 1 ||
    declaration?.type !== 'VariableDeclarator' ||
    declaration.parent.kind === 'var' ||
    declaration.id.type !== 'Identifier' ||
    !declaration.init ||
    variable.references.some(
      reference =>
        reference.isWrite() && reference.identifier !== declaration.id,
    )
  ) {
    return null
  }
  return declaration
}

/**
 * Excludes once-only initializers and loop sources at their own boundary.
 *
 * @param node - Descendant of a possible repetition.
 * @param repetition - Loop or inline callback.
 * @returns Whether the containing region runs for successive iterations.
 */
function isRepeated(node: TSESTree.Node, repetition: Repetition): boolean {
  let child = getChild(node, repetition)
  switch (repetition.type) {
    case 'DoWhileStatement':
    case 'WhileStatement':
      return true
    case 'ForOfStatement':
    case 'ForInStatement':
      return child !== repetition.right
    case 'ForStatement':
      return child !== repetition.init
    default:
      return (
        child === repetition.body ||
        repetition.params.some(parameter => parameter === child)
      )
  }
}

/**
 * Finds the receiver of an iteration method by method syntax alone. Custom
 * methods with these names are assumed to share their standard iteration
 * behavior.
 *
 * @param node - Possible inline callback.
 * @returns The iterated value, or no match for other functions.
 */
function getCallbackReceiver(node: FunctionNode): TSESTree.Node | null {
  if (node.generator) {
    return null
  }
  let argument = getWrapped(node)
  let call = argument.parent
  if (call?.type !== 'CallExpression' || call.arguments[0] !== argument) {
    return null
  }
  let callee = unwrap(call.callee)
  if (callee.type !== 'MemberExpression') {
    return null
  }
  let method = getProperty(callee)
  return method !== null && iterationMethods.has(method) ? callee.object : null
}

/**
 * Removes assertions and optional-chain wrappers that preserve a value.
 *
 * @param node - Possibly wrapped expression.
 * @returns Its underlying expression.
 */
function unwrap(node: TSESTree.Node): TSESTree.Node {
  let current = node
  while (
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSNonNullExpression' ||
    current.type === 'TSTypeAssertion' ||
    current.type === 'TSAsExpression' ||
    current.type === 'ChainExpression'
  ) {
    current = current.expression
  }
  return current
}

/**
 * Recognizes loops and inline iteration callbacks.
 *
 * @param node - Possible repeated execution boundary.
 * @returns A loop or recognized callback, if present.
 */
function getRepetition(node: TSESTree.Node): Repetition | null {
  switch (node.type) {
    case 'DoWhileStatement':
    case 'ForInStatement':
    case 'ForOfStatement':
    case 'WhileStatement':
    case 'ForStatement':
      return node
    default:
      return isFunction(node) && getCallbackReceiver(node) ? node : null
  }
}

/**
 * Reads ordinary names and literal computed member keys.
 *
 * @param member - Member access to inspect.
 * @returns Its static name, or no match for a dynamic property.
 */
function getProperty(member: TSESTree.MemberExpression): string | null {
  if (!member.computed && member.property.type === 'Identifier') {
    return member.property.name
  }
  return (
      member.property.type === 'Literal' &&
        typeof member.property.value === 'string'
    ) ?
      member.property.value
    : null
}

/**
 * Finds the collection whose items a loop or callback iterates.
 *
 * @param repetition - Loop or recognized callback.
 * @returns The iterated value, or no match for loops without one.
 */
function getIterated(repetition: Repetition): TSESTree.Node | null {
  if (repetition.type === 'ForOfStatement') {
    return repetition.right
  }
  return isFunction(repetition) ? getCallbackReceiver(repetition) : null
}

/**
 * Identifies function boundaries independently of their surrounding syntax.
 *
 * @param node - Possible function.
 * @returns Whether the node starts a function execution scope.
 */
function isFunction(node: TSESTree.Node): node is FunctionNode {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression'
  )
}

/**
 * Finds the outermost assertion or optional-chain wrapper around a value.
 *
 * @param node - Value whose consumer is needed.
 * @returns The expression directly presented to its consumer.
 */
function getWrapped(node: TSESTree.Node): TSESTree.Node {
  let current = node
  while (current.parent && unwrap(current.parent) === unwrap(node)) {
    current = current.parent
  }
  return current
}

/**
 * Finds the immediate child of a boundary that contains the expression.
 *
 * @param node - Descendant to locate.
 * @param boundary - Boundary known to be an ancestor of the node.
 * @returns The containing child of that ancestor.
 */
function getChild(node: TSESTree.Node, boundary: TSESTree.Node): TSESTree.Node {
  let child = node
  while (child.parent && child.parent !== boundary) {
    child = child.parent
  }
  return child
}

/**
 * Recognizes only direct primitive string annotations.
 *
 * @param identifier - Annotated declaration or parameter.
 * @returns Whether its annotation explicitly names the primitive string type.
 */
function hasStringAnnotation(identifier: TSESTree.Identifier): boolean {
  return identifier.typeAnnotation?.typeAnnotation.type === 'TSStringKeyword'
}

/**
 * Identifies regular expression literals without interpreting ordinary values.
 *
 * @param node - Possible regular expression literal.
 * @returns Whether the parser supplied regular expression metadata.
 */
function isRegexLiteral(node: TSESTree.Node): node is TSESTree.RegExpLiteral {
  return node.type === 'Literal' && 'regex' in node
}
