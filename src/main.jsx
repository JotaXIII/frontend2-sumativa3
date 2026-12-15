import { createRoot } from 'react-dom/client'
import { App } from './App.jsx'
import { worker } from './mocks/browser.js'
import './styles.css'

const root = createRoot(document.getElementById('root'))

worker.start({
  onUnhandledRequest: 'bypass',
  serviceWorker: { url: new URL('mockServiceWorker.js', window.location.href).pathname },
}).then(() => {
  root.render(<App />)
}).catch(() => {
  root.render(<p role="alert">No se pudo iniciar la aplicación. Recarga la página.</p>)
})
