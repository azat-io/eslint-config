import type { ESLint } from 'eslint'

import testDescribeMatchesSubject from './test-describe-matches-subject'
import noRepeatedArraySearch from './no-repeated-array-search'
import filenameMatchesExport from './filename-matches-export'
import noAccumulatingSpread from './no-accumulating-spread'
import preferJsdocComments from './prefer-jsdoc-comments'
import noRegexpInLoop from './no-regexp-in-loop'
import { version, name } from '../package.json'

/**
 * Rules of this config, registered as the `azat-io` plugin. The meta gives
 * ESLint a cache key that changes with every release.
 */
export default {
  rules: {
    'test-describe-matches-subject': testDescribeMatchesSubject,
    'no-repeated-array-search': noRepeatedArraySearch,
    'filename-matches-export': filenameMatchesExport,
    'no-accumulating-spread': noAccumulatingSpread,
    'prefer-jsdoc-comments': preferJsdocComments,
    'no-regexp-in-loop': noRegexpInLoop,
  },
  meta: {
    namespace: 'azat-io',
    version,
    name,
  },
} satisfies ESLint.Plugin
