import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Ajoute les assertions lisibles (toBeInTheDocument, toHaveClass...) et vide le DOM après chaque test.
afterEach(() => {
  cleanup()
})
