import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

/* globals в vitest.config.ts выключены, поэтому автоочистка RTL не подключается сама. */
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
