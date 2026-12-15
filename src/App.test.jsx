import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql, http, HttpResponse } from 'msw'
import { server } from '../test/setup.cjs'
import { App } from './App.jsx'

function openAt(hash = '') {
  window.history.replaceState(null, '', `/${hash}`)
  render(<App />)
  return userEvent.setup()
}

test('carga el catálogo REST y filtra por categoría', async () => {
  const user = openAt()
  expect(screen.getByRole('status')).toHaveTextContent('Cargando los entrenamientos')
  expect(await screen.findAllByRole('article')).toHaveLength(4)
  await user.selectOptions(screen.getByLabelText('Categoría'), 'Fuerza')
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(screen.getByRole('heading', { name: 'Tren inferior' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Cardio activo' })).not.toBeInTheDocument()
})

test('abre un detalle GraphQL con ejercicios, repeticiones y calorías', async () => {
  const user = openAt()
  await user.click(await screen.findByRole('link', { name: 'Ver detalle de Fuerza total' }))
  const detail = await screen.findByRole('region', { name: 'Fuerza total' })
  expect(await within(detail).findByText('Sentadillas')).toBeInTheDocument()
  expect(within(detail).getByText('40 min · 280 kcal estimadas')).toBeInTheDocument()
  expect(within(detail).getAllByRole('listitem')).toHaveLength(3)
  await user.click(within(detail).getByRole('link', { name: /Volver a entrenamientos/ }))
  expect(await screen.findByRole('heading', { name: 'Entrenamientos disponibles' })).toBeInTheDocument()
})

test('agrega, completa, reabre y quita un entrenamiento del plan', async () => {
  const user = openAt('#entrenamientos/fuerza-total')
  await user.click(await screen.findByRole('button', { name: 'Agregar a mi plan' }))
  expect(screen.getByRole('status')).toHaveTextContent('Pendiente')
  await user.click(screen.getByRole('button', { name: 'Marcar como completado' }))
  expect(screen.getByRole('status')).toHaveTextContent('Completado')
  expect(JSON.parse(localStorage.getItem('ritmo-plan'))).toEqual({ 'fuerza-total': 'completed' })
  await user.click(screen.getByRole('button', { name: 'Marcar como pendiente' }))
  await user.click(screen.getByRole('link', { name: 'Mi plan' }))
  expect(await screen.findByRole('heading', { name: 'Entrenamientos guardados' })).toBeInTheDocument()
  expect(screen.getByText('Pendiente')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Ver detalle de Fuerza total' }))
  await user.click(await screen.findByRole('button', { name: 'Quitar del plan' }))
  await user.click(screen.getByRole('link', { name: 'Mi plan' }))
  expect(await screen.findByText('Tu plan está vacío.')).toBeInTheDocument()
})

test('recupera el plan guardado al abrir la aplicación', async () => {
  localStorage.setItem('ritmo-plan', JSON.stringify({ 'cardio-activo': 'completed' }))
  openAt('#mi-plan')
  expect(await screen.findByRole('heading', { name: 'Cardio activo' })).toBeInTheDocument()
  expect(screen.getByText('Completados: 1')).toBeInTheDocument()
})

test('tolera datos locales inválidos', async () => {
  localStorage.setItem('ritmo-plan', '{')
  openAt('#mi-plan')
  expect(await screen.findByText('Tu plan está vacío.')).toBeInTheDocument()
})

test('muestra el catálogo vacío', async () => {
  server.use(http.get('*/api/workouts', () => HttpResponse.json([])))
  openAt()
  expect(await screen.findByText('No hay entrenamientos disponibles.')).toBeInTheDocument()
})

test('recupera el listado al reintentar después de un error REST', async () => {
  server.use(http.get('*/api/workouts', () => new HttpResponse(null, { status: 503 }), { once: true }))
  const user = openAt()
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar los entrenamientos.')
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findAllByRole('article')).toHaveLength(4)
})

test('recupera el detalle al reintentar después de un error GraphQL', async () => {
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({
    errors: [{ message: 'Servicio no disponible' }],
  }), { once: true }))
  const user = openAt('#entrenamientos/cardio-activo')
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el detalle.')
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Saltos de tijera')).toBeInTheDocument()
})

test('muestra un error HTTP devuelto por GraphQL', async () => {
  server.use(graphql.query('WorkoutDetail', () => new HttpResponse(null, { status: 500 })))
  openAt('#entrenamientos/cardio-activo')
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el detalle.')
})

test('muestra un aviso cuando GraphQL no devuelve el detalle', async () => {
  server.use(graphql.query('WorkoutDetail', () => HttpResponse.json({ data: { workout: null } })))
  openAt('#entrenamientos/cardio-activo')
  expect(await screen.findByRole('alert')).toHaveTextContent('El detalle no está disponible.')
})

test('avisa cuando se abre una dirección de entrenamiento desconocida', async () => {
  openAt('#entrenamientos/desconocido')
  expect(await screen.findByRole('heading', { name: 'Entrenamiento no encontrado' })).toBeInTheDocument()
})
