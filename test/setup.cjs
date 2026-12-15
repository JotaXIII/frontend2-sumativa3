require('@testing-library/jest-dom')
const { setupServer } = require('msw/node')
const { handlers } = require('../src/mocks/handlers.js')

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  server.resetHandlers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})
afterAll(() => server.close())

module.exports = { server }
