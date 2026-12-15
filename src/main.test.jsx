import { screen } from '@testing-library/react'

jest.mock('./mocks/browser.js', () => ({
  worker: { start: jest.fn() },
}))

test.each([true, false])('inicia la aplicación con resultado %s al preparar MSW', async (starts) => {
  jest.resetModules()
  const { worker } = require('./mocks/browser.js')
  const { createElement } = require('react')
  jest.doMock('./App.jsx', () => ({
    App: () => createElement('h1', null, 'Entrenamientos'),
  }))
  if (starts) worker.start.mockResolvedValue(undefined)
  else worker.start.mockRejectedValue(new Error('MSW'))

  document.body.innerHTML = '<div id="root"></div>'
  require('./main.jsx')

  if (starts) expect(await screen.findByRole('heading', { name: 'Entrenamientos' })).toBeInTheDocument()
  else expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo iniciar la aplicación.')
})
