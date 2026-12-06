import { expect, it } from 'vitest'
// @ts-expect-error CLI module intentionally uses plain Node JavaScript.
import { violations } from '../../scripts/check-boundaries.mjs'
it('rejects shared-to-context imports and framework-dependent domain models', () => {
  expect(
    violations(
      'src/shared/infrastructure/http.ts',
      "import { session } from '../../identity-and-access/application/session'",
    ),
  ).toHaveLength(2)
  expect(violations('src/community/domain/profile.ts', "import { ref } from 'vue'")).toHaveLength(1)
  expect(
    violations('src/community/domain/profile.ts', "import type { House } from './models'"),
  ).toHaveLength(0)
})
