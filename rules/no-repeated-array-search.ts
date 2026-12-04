import type {
  Node as TypeScriptNode,
  TypeChecker,
  Program,
  Type,
} from 'typescript'
import type { TSESTree } from '@typescript-eslint/types'
import type { Scope, Rule } from 'eslint'

/**
 * Syntax whose body can run more than once.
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
 * Functions form execution boundaries unless called by a known array method.
 */
type FunctionNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression

/**
 * A static member path rooted in a lexical binding.
 */
interface ArrayPath {
  variable: Scope.Variable
  properties: string[]
}

/**
 * Array evidence, with bounded arrays kept separate from possible large inputs.
 */
type ArrayKind = 'unknown' | 'array' | 'fixed'

/**
 * Searching methods not already covered by the Set preference rule.
 */
let searchMethods = new Set(['findIndex', 'filter', 'find'])

/**
 * Methods that run an inline callback over the array's items.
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
 * Methods that can invalidate a lookup index of an array.
 */
let mutationMethods = new Set([
  'copyWithin',
  'reverse',
  'unshift',
  'splice',
  'shift',
  'fill',
  'push',
  'sort',
  'pop',
])

/**
 * Methods whose result is an array when their receiver is an array.
 */
let arrayMethods = new Set([
  'toReversed',
  'toSpliced',
  'toSorted',
  'flatMap',
  'filter',
  'concat',
  'slice',
  'flat',
  'with',
  'map',
])

let rule: Rule.RuleModule = {
  create: context => {
    let services = context.sourceCode.parserServices as TypeServices
    let checker = services.program?.getTypeChecker()

    /**
     * Resolves an identifier without confusing shadowed names.
     *
     * @param identifier - Identifier to resolve.
     * @returns Its binding, if known.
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
     * Reads a receiver with static properties and a declared root.
     *
     * @param node - Search receiver.
     * @returns The binding and its property path, or no safe path.
     */
    function getPath(node: TSESTree.Node): ArrayPath | null {
      let current = unwrap(node)
      let properties: string[] = []
      while (current.type === 'MemberExpression') {
        let property = getProperty(current)
        if (property === null) {
          return null
        }
        properties.unshift(property)
        current = unwrap(current.object)
      }
      if (current.type !== 'Identifier') {
        return null
      }
      let variable = resolve(current)
      return variable ? { properties, variable } : null
    }

    /**
     * Reads direct annotations without requiring type-aware linting.
     *
     * @param annotation - Type syntax attached to a binding or assertion.
     * @returns Array evidence expressed by that annotation.
     */
    function getAnnotationKind(annotation: TSESTree.TypeNode): ArrayKind {
      let current = annotation
      while (
        current.type === 'TSTypeOperator' &&
        current.operator === 'readonly' &&
        current.typeAnnotation
      ) {
        current = current.typeAnnotation
      }
      if (current.type === 'TSArrayType') {
        return 'array'
      }
      if (current.type === 'TSTupleType') {
        return 'fixed'
      }
      if (
        current.type === 'TSTypeReference' &&
        current.typeName.type === 'Identifier' &&
        (current.typeName.name === 'Array' ||
          current.typeName.name === 'ReadonlyArray') &&
        !resolve(current.typeName)?.defs.length
      ) {
        return 'array'
      }
      return 'unknown'
    }

    /**
     * Identifies arrays from syntax first, then from existing type information.
     * Fixed literals are deliberately skipped even when annotated as arrays.
     *
     * @param node - Value whose array nature is needed.
     * @param visited - Bindings already inspected while following initializers.
     * @returns Whether the array can have input-dependent size.
     */
    function getArrayKind(
      node: TSESTree.Node,
      visited = new Set<Scope.Variable>(),
    ): ArrayKind {
      let current = node
      for (;;) {
        let expression = unwrap(current)
        if (expression.type === 'ArrayExpression') {
          return (
              expression.elements.some(
                element => element?.type === 'SpreadElement',
              )
            ) ?
              'array'
            : 'fixed'
        }
        if (expression.type === 'Identifier') {
          let variable = resolve(expression)
          if (
            variable &&
            !visited.has(variable) &&
            variable.references.every(
              reference => !(reference.isWrite() && !reference.init),
            ) &&
            variable.defs.filter(definition => {
              let declaration = definition.node as TSESTree.Node
              return (
                declaration.type !== 'VariableDeclarator' ||
                declaration.init !== null
              )
            }).length <= 1
          ) {
            visited.add(variable)
            for (let definition of variable.defs) {
              let declaration = definition.node as TSESTree.Node
              if (
                declaration.type === 'VariableDeclarator' &&
                declaration.id.type === 'Identifier' &&
                declaration.init
              ) {
                let kind = getArrayKind(declaration.init, visited)
                if (kind !== 'unknown') {
                  return kind
                }
              }
            }
            for (let identifier of variable.identifiers) {
              let binding = identifier as TSESTree.Identifier
              if (binding.typeAnnotation) {
                let kind = getAnnotationKind(
                  binding.typeAnnotation.typeAnnotation,
                )
                if (kind !== 'unknown') {
                  return kind
                }
              }
            }
          }
        }
        if (
          expression.type === 'CallExpression' &&
          expression.callee.type === 'MemberExpression'
        ) {
          let method = getProperty(expression.callee)
          let receiver = unwrap(expression.callee.object)
          if (
            method === 'from' &&
            receiver.type === 'Identifier' &&
            receiver.name === 'Array' &&
            !resolve(receiver)?.defs.length
          ) {
            return 'array'
          }
          if (method && arrayMethods.has(method)) {
            current = receiver
            continue
          }
        }
        if (
          current.type === 'TSAsExpression' ||
          current.type === 'TSTypeAssertion' ||
          current.type === 'TSSatisfiesExpression'
        ) {
          let kind = getAnnotationKind(current.typeAnnotation)
          if (kind !== 'unknown') {
            return kind
          }
        }
        let typed = services.esTreeNodeToTSNodeMap?.get(expression)
        return checker && typed ?
            getTypeKind(checker.getTypeAtLocation(typed), checker)
          : 'unknown'
      }
    }

    /**
     * Recognizes actual loops and callbacks on arrays with unbounded size.
     *
     * @param node - Possible repetition boundary.
     * @returns The loop or callback, if it repeats a relevant region.
     */
    function getRepetition(node: TSESTree.Node): Repetition | null {
      switch (node.type) {
        case 'DoWhileStatement':
        case 'ForInStatement':
        case 'WhileStatement':
        case 'ForStatement':
          return node
        case 'ForOfStatement':
          return getArrayKind(node.right) === 'fixed' ? null : node
        default: {
          if (!isFunction(node) || node.generator) {
            return null
          }
          let argument: TSESTree.Node = node
          while (argument.parent && unwrap(argument.parent) === node) {
            argument = argument.parent
          }
          let call = argument.parent
          if (
            call?.type !== 'CallExpression' ||
            call.arguments[0] !== argument ||
            call.callee.type !== 'MemberExpression'
          ) {
            return null
          }
          let method = getProperty(call.callee)
          return (
              method &&
                iterationMethods.has(method) &&
                getArrayKind(call.callee.object) === 'array'
            ) ?
              node
            : null
        }
      }
    }

    /**
     * Finds the nearest repetition and checks that the receiver stays external.
     *
     * @param call - Array search.
     * @param path - Binding and properties of its receiver.
     * @returns Whether the same array is searched repeatedly.
     */
    function repeatsSearch(
      call: TSESTree.CallExpression,
      path: ArrayPath,
    ): boolean {
      let ancestor: TSESTree.Node | undefined = call.parent
      while (ancestor) {
        let repetition = getRepetition(ancestor)
        if (repetition && isRepeated(call, repetition)) {
          return (
            !isFreshBinding(path.variable, repetition) &&
            !isChanged(path, repetition)
          )
        }
        if (
          isFunction(ancestor) ||
          ((ancestor.type === 'PropertyDefinition' ||
            ancestor.type === 'AccessorProperty') &&
            !ancestor.static &&
            getChild(call, ancestor) === ancestor.value)
        ) {
          return false
        }
        ancestor = ancestor.parent
      }
      return false
    }

    return {
      CallExpression: (node: unknown) => {
        let call = node as TSESTree.CallExpression
        if (call.callee.type !== 'MemberExpression') {
          return
        }
        let method = getProperty(call.callee)
        if (!method || !searchMethods.has(method)) {
          return
        }
        let receiver = call.callee.object
        let path = getPath(receiver)
        if (
          path &&
          getArrayKind(receiver) === 'array' &&
          repeatsSearch(call, path)
        ) {
          context.report({
            messageId: 'repeatedArraySearch',
            data: { method },
            loc: call.loc,
          })
        }
      },
    }
  },
  meta: {
    docs: {
      url: 'https://github.com/azat-io/eslint-config/blob/main/rules/docs/no-repeated-array-search.md',
      description: 'Disallow repeatedly searching the same array inside a loop',
    },
    messages: {
      repeatedArraySearch:
        'Repeated .{{method}}() calls scan the same array on each iteration. Consider precomputing the result or building an index.',
    },
    type: 'suggestion',
    schema: [],
  },
}

export default rule

/**
 * Recognizes writes through ordinary assignments and destructuring patterns.
 * Computed keys and default values are reads, not assignment targets.
 *
 * @param node - Complete member access rooted at the collection binding.
 * @returns Whether the member is replaced, updated, deleted or loop-assigned.
 */
function isWriteTarget(node: TSESTree.Node): boolean {
  let target = node
  for (;;) {
    let parent: TSESTree.Node | undefined = target.parent
    if (
      (parent?.type === 'AssignmentExpression' && parent.left === target) ||
      (parent?.type === 'UpdateExpression' && parent.argument === target) ||
      (parent?.type === 'UnaryExpression' && parent.operator === 'delete') ||
      ((parent?.type === 'ForOfStatement' ||
        parent?.type === 'ForInStatement') &&
        parent.left === target)
    ) {
      return true
    }
    if (
      parent?.type === 'ArrayPattern' ||
      parent?.type === 'ObjectPattern' ||
      (parent?.type === 'AssignmentPattern' && parent.left === target) ||
      (parent?.type === 'RestElement' && parent.argument === target) ||
      (parent?.type === 'Property' &&
        parent.value === target &&
        parent.parent.type === 'ObjectPattern')
    ) {
      target = parent
    } else {
      return false
    }
  }
}

/**
 * Checks direct writes and mutating method calls rooted at the collection.
 *
 * @param path - Static path of the searched collection.
 * @param repetition - Repeated region.
 * @returns Whether a known write can invalidate an index of the array.
 */
function isChanged(path: ArrayPath, repetition: Repetition): boolean {
  return path.variable.references.some(reference => {
    let identifier = reference.identifier as TSESTree.Identifier
    if (!isRepeated(identifier, repetition, true)) {
      return false
    }
    if (reference.isWrite()) {
      return true
    }
    let { properties, node } = getAccess(identifier)
    let { parent } = node
    if (isWriteTarget(node)) {
      return overlaps(path.properties, properties)
    }
    if (parent?.type === 'CallExpression' && parent.callee === node) {
      let method = properties.at(-1)
      return (
        method !== undefined &&
        method !== null &&
        mutationMethods.has(method) &&
        overlaps(path.properties, properties.slice(0, -1))
      )
    }
    return false
  })
}

/**
 * Reads arrays, nullable arrays, unions and constrained generic arrays.
 *
 * @param type - Type already known to the parser's checker.
 * @param checker - Existing type checker.
 * @returns Array evidence without guessing about unknown types.
 */
function getTypeKind(type: Type, checker: TypeChecker): ArrayKind {
  if (type.isTypeParameter()) {
    let constraint = checker.getBaseConstraintOfType(type)
    return constraint ? getTypeKind(constraint, checker) : 'unknown'
  }
  let value = checker.getNonNullableType(type)
  if (value.isUnion()) {
    let kinds = new Set(value.types.map(part => getTypeKind(part, checker)))
    if (kinds.has('unknown')) {
      return 'unknown'
    }
    return kinds.has('array') ? 'array' : 'fixed'
  }
  if (checker.isTupleType(value)) {
    return 'fixed'
  }
  return checker.isArrayType(value) ? 'array' : 'unknown'
}

/**
 * Selects regions evaluated repeatedly, optionally including loop bindings.
 *
 * @param node - Node to locate in the boundary.
 * @param repetition - Loop or inline callback.
 * @param includeBinding - Whether writes by for-of and for-in count.
 * @returns Whether this region runs on successive iterations.
 */
function isRepeated(
  node: TSESTree.Node,
  repetition: Repetition,
  includeBinding = false,
): boolean {
  let child = getChild(node, repetition)
  if (!child) {
    return false
  }
  switch (repetition.type) {
    case 'DoWhileStatement':
    case 'WhileStatement':
      return true
    case 'ForOfStatement':
    case 'ForInStatement':
      return (
        child === repetition.body ||
        (includeBinding && child === repetition.left)
      )
    case 'ForStatement':
      return child !== repetition.init
    default:
      return child === repetition.body
  }
}

/**
 * Excludes bindings created or initialized for each repetition.
 *
 * @param variable - Root of the searched array.
 * @param repetition - Enclosing loop or callback.
 * @returns Whether the root is fresh rather than retained.
 */
function isFreshBinding(
  variable: Scope.Variable,
  repetition: Repetition,
): boolean {
  return variable.identifiers.some(identifier => {
    let declaration = identifier as TSESTree.Identifier
    if (isFunction(repetition)) {
      return getChild(declaration, repetition) !== null
    }
    let { parent } = declaration
    if (
      parent.type === 'VariableDeclarator' &&
      parent.init === null &&
      parent.parent.kind === 'var'
    ) {
      return false
    }
    return isRepeated(declaration, repetition, true)
  })
}

/**
 * Follows one occurrence of a binding through its member accesses.
 *
 * @param identifier - Root reference.
 * @returns Full access and its static or unknown properties.
 */
function getAccess(identifier: TSESTree.Identifier): {
  properties: (string | null)[]
  node: TSESTree.Node
} {
  let node: TSESTree.Node = identifier
  let properties: (string | null)[] = []
  for (;;) {
    let parent: TSESTree.Node | undefined = node.parent
    if (parent && unwrap(parent) === unwrap(node)) {
      node = parent
    } else if (parent?.type === 'MemberExpression' && parent.object === node) {
      properties.push(getProperty(parent))
      node = parent
    } else {
      return { properties, node }
    }
  }
}

/**
 * Removes value-preserving assertions and optional-chain wrappers.
 *
 * @param node - Node possibly wrapped by syntax.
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
 * Reads non-computed names and literal computed member keys.
 *
 * @param member - Member access to inspect.
 * @returns A static property name, or no match for a dynamic key.
 */
function getProperty(member: TSESTree.MemberExpression): string | null {
  if (!member.computed && member.property.type === 'Identifier') {
    return member.property.name
  }
  if (
    member.property.type === 'Literal' &&
    typeof member.property.value === 'string'
  ) {
    return member.property.value
  }
  return null
}

/**
 * Locates the direct child of a boundary containing a node.
 *
 * @param node - Descendant to locate.
 * @param boundary - Enclosing boundary.
 * @returns Containing child, when the node is inside the boundary.
 */
function getChild(
  node: TSESTree.Node,
  boundary: TSESTree.Node,
): TSESTree.Node | null {
  let child = node
  while (child.parent && child.parent !== boundary) {
    child = child.parent
  }
  return child.parent === boundary ? child : null
}

/**
 * Compares access paths, treating unknown properties conservatively.
 *
 * @param target - Searched collection path.
 * @param changed - Path that was written or mutated.
 * @returns Whether either path can contain the other.
 */
function overlaps(target: string[], changed: (string | null)[]): boolean {
  return target.every(
    (property, index) =>
      index >= changed.length ||
      changed[index] === null ||
      changed[index] === property,
  )
}

/**
 * Identifies boundaries whose bodies do not execute with their declarations.
 *
 * @param node - Possible function.
 * @returns Whether it is a function boundary.
 */
function isFunction(node: TSESTree.Node): node is FunctionNode {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression'
  )
}
