import { describe, it, expect } from 'vitest'
import server from '../src/index'

describe('health', () => {
  it('exports server', () => {
    expect(server).toBeDefined()
  })
})
