import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    }
  },
  usePathname() {
    return '/dashboard'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

// Mock fetch globally
global.fetch = jest.fn()

// Mock Request/Response for Node.js environment
if (typeof Request === 'undefined') {
  global.Request = jest.fn().mockImplementation((url, init) => {
    const urlObj = new URL(url)
    return {
      url,
      method: init?.method || 'GET',
      body: init?.body,
      json: async () => {
        if (init?.body === 'invalid json') {
          throw new SyntaxError('Unexpected token')
        }
        return init?.body ? JSON.parse(init?.body) : {}
      },
      text: async () => init?.body || '',
    }
  })
}

if (typeof Response === 'undefined') {
  global.Response = jest.fn().mockImplementation((body, init) => ({
    ok: (init?.status || 200) >= 200 && (init?.status || 200) < 300,
    status: init?.status || 200,
    json: async () => JSON.parse(body || '{}'),
  }))
}

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))

// Suppress console errors during tests
const originalError = console.error
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render')
    ) {
      return
    }
    originalError.call(console, ...args)
  }
})

afterAll(() => {
  console.error = originalError
})