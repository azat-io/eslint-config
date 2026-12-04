import type { TSESTree } from '@typescript-eslint/types'
import type { Scope, Rule } from 'eslint'

/**
 * Syntax that may run a body repeatedly.
 */
type Repetition =
  | TSESTree.DoWhileStatement
  | TSESTree.ForInStatement
  | TSESTree.ForOfStatement
  | TSESTree.WhileStatement
  | TSESTree.ForStatement
  | FunctionNode

/**
 * A function whose body belongs to one call.
 */
type FunctionNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression

/**
 * Methods that call their first argument for successive items.
 */
let iterationMethods = new Set([
  'reduceRight',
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

let rule: Rule.RuleModule = {
  create: context => {
    /**
     * Resolves the declaration of an identifier, including shadowed names.
     *
     * @param identifier - Reference or declaration to resolve.
     * @returns Its variable, when declared in this file.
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
     * Checks whether a literal becomes the next value of an accumulator.
     *
     * @param literal - Growing array or object literal.
     * @param variable - Variable copied by its spread.
     * @returns Whether successive iterations retain the copied value.
     */
    function isAccumulating(
      literal: TSESTree.ObjectExpression | TSESTree.ArrayExpression,
      variable: Scope.Variable,
    ): boolean {
      let result = getResult(literal)
      let { parent } = result
      let target: TSESTree.Identifier | null = null
      if (parent?.type === 'AssignmentExpression' && parent.right === result) {
        let assigned = unwrap(parent.left)
        if (
          parent.operator !== '=' ||
          assigned.type !== 'Identifier' ||
          resolve(assigned) !== variable
        ) {
          return false
        }
        target = assigned
        if (repeatsAssignment(parent, variable, target)) {
          return true
        }
        result = getResult(parent)
      }

      let callback = getReturningFunction(result)
      if (!callback) {
        return false
      }
      let method = getIterationMethod(callback)
      let [parameter] = callback.params
      return (
        (method === 'reduce' || method === 'reduceRight') &&
        parameter?.type === 'Identifier' &&
        resolve(parameter) === variable &&
        !hasOtherWrites(variable, callback, target)
      )
    }

    return {
      SpreadElement: (node: unknown) => {
        let spread = node as TSESTree.SpreadElement
        let copied = unwrap(spread.argument)
        let literal = spread.parent
        if (
          copied.type !== 'Identifier' ||
          (literal.type !== 'ArrayExpression' &&
            literal.type !== 'ObjectExpression') ||
          !canGrow(literal, copied.name)
        ) {
          return
        }
        let variable = resolve(copied)
        if (variable && isAccumulating(literal, variable)) {
          context.report({
            messageId: 'accumulatingSpread',
            data: { name: copied.name },
            loc: spread.loc,
          })
        }
      },
    }
  },
  meta: {
    docs: {
      url: 'https://github.com/azat-io/eslint-config/blob/main/rules/docs/no-accumulating-spread.md',
      description: 'Disallow repeatedly spreading a growing accumulator',
    },
    messages: {
      accumulatingSpread:
        "Copying accumulator '{{name}}' on every iteration can become quadratic as it grows.",
    },
    type: 'suggestion',
    schema: [],
  },
}

export default rule

/**
 * Reads the method of an inline iteration callback. This intentionally uses
 * syntax alone and does not try to infer custom method implementations.
 *
 * @param callback - Function passed as the first argument.
 * @returns Known iteration method, or no match.
 */
function getIterationMethod(callback: FunctionNode): string | null {
  if (callback.generator) {
    return null
  }
  let argument: TSESTree.Node = callback
  while (argument.parent && unwrap(argument.parent) === callback) {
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
  let { computed, property } = call.callee
  let method: string | null = null
  if (!computed && property.type === 'Identifier') {
    method = property.name
  } else if (
    property.type === 'Literal' &&
    typeof property.value === 'string'
  ) {
    method = property.value
  }
  return method !== null && iterationMethods.has(method) ? method : null
}

/**
 * Checks whether an assignment can repeat without recreating its binding.
 * Unrelated writes are skipped instead of guessing whether they reset it.
 *
 * @param assignment - Assignment that copies the accumulator.
 * @param variable - Binding it updates.
 * @param target - Its one expected write reference.
 * @returns Whether the value is retained across iterations.
 */
function repeatsAssignment(
  assignment: TSESTree.AssignmentExpression,
  variable: Scope.Variable,
  target: TSESTree.Identifier,
): boolean {
  let ancestor: TSESTree.Node | undefined = assignment.parent
  while (ancestor) {
    let repetition = getRepetition(ancestor)
    if (repetition && isRepeated(assignment, repetition)) {
      return (
        !isFreshBinding(variable, repetition) &&
        !hasOtherWrites(variable, repetition, target)
      )
    }
    if (
      isFunction(ancestor) ||
      ((ancestor.type === 'PropertyDefinition' ||
        ancestor.type === 'AccessorProperty') &&
        !ancestor.static &&
        getChild(assignment, ancestor) === ancestor.value)
    ) {
      return false
    }
    ancestor = ancestor.parent
  }
  return false
}

/**
 * Excludes declarations and parameters created for each iteration.
 *
 * @param variable - Accumulator binding.
 * @param repetition - Loop or callback that would repeat its assignment.
 * @returns Whether the binding is recreated inside it.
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
    return (
      isRepeated(declaration, repetition) ||
      ((repetition.type === 'ForOfStatement' ||
        repetition.type === 'ForInStatement') &&
        getChild(declaration, repetition) === repetition.left)
    )
  })
}

/**
 * Tests whether a literal may add to the accumulator's size. Named object
 * properties only replace a fixed set of keys and do not count as growth.
 *
 * @param literal - Array or object containing the copied accumulator.
 * @param name - Name of the copied variable.
 * @returns Whether the literal contains potentially growing content.
 */
function canGrow(
  literal: TSESTree.ObjectExpression | TSESTree.ArrayExpression,
  name: string,
): boolean {
  if (literal.type === 'ArrayExpression') {
    return literal.elements.length > 1
  }
  return literal.properties.some(property => {
    if (property.type === 'SpreadElement') {
      let argument = unwrap(property.argument)
      return argument.type !== 'Identifier' || argument.name !== name
    }
    let key = unwrap(property.key)
    return (
      property.computed &&
      key.type !== 'Literal' &&
      (key.type !== 'TemplateLiteral' || key.expressions.length > 0)
    )
  })
}

/**
 * Conservatively skips values that another write might reset or replace.
 *
 * @param variable - Accumulator binding.
 * @param repetition - Repeated region being checked.
 * @param target - The accumulation's write reference, if it is an assignment.
 * @returns Whether another write makes accumulation uncertain.
 */
function hasOtherWrites(
  variable: Scope.Variable,
  repetition: Repetition,
  target: TSESTree.Identifier | null,
): boolean {
  return variable.references.some(
    reference =>
      reference.isWrite() &&
      reference.identifier !== target &&
      (isRepeated(reference.identifier as TSESTree.Identifier, repetition) ||
        ((repetition.type === 'ForOfStatement' ||
          repetition.type === 'ForInStatement') &&
          getChild(reference.identifier as TSESTree.Identifier, repetition) ===
            repetition.left)),
  )
}

/**
 * Finds expressions that can return a literal unchanged.
 *
 * @param node - Value used in an enclosing expression.
 * @returns Its outermost result-preserving expression.
 */
function getResult(node: TSESTree.Node): TSESTree.Node {
  let result = node
  for (;;) {
    let { parent } = result
    if (
      !parent ||
      (unwrap(parent) !== unwrap(result) &&
        (parent.type !== 'ConditionalExpression' || parent.test === result) &&
        (parent.type !== 'LogicalExpression' ||
          (parent.operator === '&&' && parent.right !== result)) &&
        (parent.type !== 'SequenceExpression' ||
          parent.expressions.at(-1) !== result))
    ) {
      return result
    }
    result = parent
  }
}

/**
 * Finds the function that directly returns an expression.
 *
 * @param result - Expression after result-preserving wrappers.
 * @returns The returning function, if any.
 */
function getReturningFunction(result: TSESTree.Node): FunctionNode | null {
  let { parent } = result
  if (parent?.type === 'ArrowFunctionExpression' && parent.body === result) {
    return parent
  }
  if (parent?.type !== 'ReturnStatement') {
    return null
  }
  let ancestor: TSESTree.Node | undefined = parent.parent
  while (ancestor && !isFunction(ancestor)) {
    ancestor = ancestor.parent
  }
  return ancestor ?? null
}

/**
 * Excludes once-only loop initializers and iteration sources.
 *
 * @param node - Code within a possible repetition.
 * @param repetition - Loop or callback.
 * @returns Whether its region runs on successive iterations.
 */
function isRepeated(node: TSESTree.Node, repetition: Repetition): boolean {
  let child = getChild(node, repetition)
  if (!child) {
    return false
  }
  switch (repetition.type) {
    case 'DoWhileStatement':
    case 'WhileStatement':
      return true
    case 'ForStatement':
      return child !== repetition.init
    default:
      return child === repetition.body
  }
}

/**
 * Recognizes loops and inline iteration callbacks.
 *
 * @param node - Possible repetition boundary.
 * @returns The boundary, or no match.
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
      return isFunction(node) && getIterationMethod(node) ? node : null
  }
}

/**
 * Removes TypeScript assertions that preserve an expression's value.
 *
 * @param node - Possibly wrapped node.
 * @returns The expression without assertions.
 */
function unwrap(node: TSESTree.Node): TSESTree.Node {
  let current = node
  while (
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSNonNullExpression' ||
    current.type === 'TSTypeAssertion' ||
    current.type === 'TSAsExpression'
  ) {
    current = current.expression
  }
  return current
}

/**
 * Finds the direct child of a boundary that contains a node.
 *
 * @param node - Descendant to find.
 * @param boundary - Enclosing node.
 * @returns The containing child, if the node is inside the boundary.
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
 * Checks function boundaries, including declarations that cannot be inline
 * iteration callbacks.
 *
 * @param node - Node to inspect.
 * @returns Whether it starts a function.
 */
function isFunction(node: TSESTree.Node): node is FunctionNode {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression'
  )
}
