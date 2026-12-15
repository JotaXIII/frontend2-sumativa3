import { useEffect, useState } from 'react'
import { getWorkoutDetail, getWorkouts } from './api.js'

function subscribeToHash(setRoute) {
  function updateRoute() {
    setRoute(window.location.hash)
  }

  window.addEventListener('hashchange', updateRoute)
  return () => window.removeEventListener('hashchange', updateRoute)
}

function useRequest(load) {
  const [state, setState] = useState({ data: null, status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal).then((data) => {
      if (!controller.signal.aborted) setState({ data, status: 'ready' })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ data: null, status: 'error' })
    })

    return () => controller.abort()
  }, [load, attempt])

  function retry() {
    setState({ data: null, status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return { ...state, retry }
}

function readPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem('ritmo-plan'))
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    return {}
  }
}

function RequestMessage({ status, retry, subject }) {
  if (status === 'loading') return <p role="status">Cargando {subject}…</p>
  return (
    <div className="notice" role="alert">
      <p>No se pudo cargar {subject}.</p>
      <button type="button" onClick={retry}>Reintentar</button>
    </div>
  )
}

function WorkoutCard({ workout, progress }) {
  const { id, title, category, duration } = workout
  return (
    <article className="card">
      <div className="card-meta">
        <span className="category" data-category={category}>{category}</span>
        <span>{duration} min</span>
      </div>
      <h3>{title}</h3>
      {progress && <p className="progress">{progress === 'completed' ? 'Completado' : 'Pendiente'}</p>}
      <a className="card-link" href={`#entrenamientos/${id}`} aria-label={`Ver detalle de ${title}`}>
        Ver detalle <span aria-hidden="true">↗</span>
      </a>
    </article>
  )
}

function WorkoutList({ workouts, plan, planOnly }) {
  const [category, setCategory] = useState('Todas')
  const categories = ['Todas', ...new Set(workouts.map((workout) => workout.category))]
  const visible = workouts.filter((workout) => (
    planOnly ? Boolean(plan[workout.id]) : category === 'Todas' || workout.category === category
  ))

  return (
    <section aria-labelledby="list-title">
      <div className="section-heading">
        <h2 id="list-title">{planOnly ? 'Entrenamientos guardados' : 'Entrenamientos disponibles'}</h2>
        {!planOnly && (
          <label>
            Categoría
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="notice">{planOnly ? 'Tu plan está vacío.' : 'No hay entrenamientos disponibles.'}</p>
      ) : (
        <div className="cards">
          {visible.map((workout) => <WorkoutCard key={workout.id} workout={workout} progress={plan[workout.id]} />)}
        </div>
      )}
    </section>
  )
}

function WorkoutDetail({ workout, progress, updatePlan }) {
  const [load] = useState(() => (signal) => getWorkoutDetail(workout.id, signal))
  const { data, status, retry } = useRequest(load)

  return (
    <section className="detail" aria-labelledby="detail-title">
      <a className="back" href="#entrenamientos">← Volver a entrenamientos</a>
      <div className="detail-card">
        <span className="category" data-category={workout.category}>{workout.category}</span>
        <h1 id="detail-title">{workout.title}</h1>
        <p className="detail-meta">{workout.duration} min{data && ` · ${data.calories} kcal estimadas`}</p>
        {status !== 'ready' ? (
          <RequestMessage status={status} retry={retry} subject="el detalle" />
        ) : data ? (
          <>
            <h2>Ejercicios</h2>
            <ul className="exercises">
              {data.exercises.map(({ name, reps }) => (
                <li key={name}><span>{name}</span><strong>{reps}</strong></li>
              ))}
            </ul>
            <div className="plan-actions">
              {progress ? (
                <>
                  <button type="button" onClick={() => updatePlan(workout.id, progress === 'completed' ? 'pending' : 'completed')}>
                    {progress === 'completed' ? 'Marcar como pendiente' : 'Marcar como completado'}
                  </button>
                  <button type="button" className="secondary" onClick={() => updatePlan(workout.id)}>
                    Quitar del plan
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => updatePlan(workout.id, 'pending')}>Agregar a mi plan</button>
              )}
              {progress && <span role="status">{progress === 'completed' ? 'Completado' : 'Pendiente'}</span>}
            </div>
          </>
        ) : <p role="alert">El detalle no está disponible.</p>}
      </div>
    </section>
  )
}

export function App() {
  const [route, setRoute] = useState(() => window.location.hash)
  const [plan, setPlan] = useState(readPlan)
  const { data, status, retry } = useRequest(getWorkouts)
  const planOnly = route === '#mi-plan'
  const detailId = route.startsWith('#entrenamientos/') ? route.slice('#entrenamientos/'.length) : null
  const workout = data?.find(({ id }) => id === detailId)
  const completedCount = Object.values(plan).filter((value) => value === 'completed').length

  useEffect(() => subscribeToHash(setRoute), [])
  useEffect(() => {
    try {
      localStorage.setItem('ritmo-plan', JSON.stringify(plan))
    } catch {
      return
    }
  }, [plan])

  function updatePlan(id, progress) {
    setPlan((current) => {
      const next = { ...current }
      if (progress) next[id] = progress
      else delete next[id]
      return next
    })
  }

  return (
    <>
      <header className="site-header">
        <div className="site-bar">
          <a className="brand" href="#entrenamientos">ritmo<span>.</span></a>
          <nav aria-label="Navegación principal">
            <a href="#entrenamientos" aria-current={!planOnly ? 'page' : undefined}>Entrenamientos</a>
            <a href="#mi-plan" aria-current={planOnly ? 'page' : undefined}>Mi plan</a>
          </nav>
        </div>
      </header>
      <main>
        {detailId ? (
          status !== 'ready' ? <RequestMessage status={status} retry={retry} subject="los entrenamientos" />
            : workout ? <WorkoutDetail key={workout.id} workout={workout} progress={plan[workout.id]} updatePlan={updatePlan} />
              : <div className="notice"><h1>Entrenamiento no encontrado</h1><a href="#entrenamientos">Volver a entrenamientos</a></div>
        ) : (
          <>
            <div className="hero">
              <h1>{planOnly ? 'Mi plan' : 'Entrenamientos'}</h1>
              {planOnly && <p>Completados: {completedCount}</p>}
            </div>
            {status === 'ready'
              ? <WorkoutList key={planOnly ? 'plan' : 'catalog'} workouts={data} plan={plan} planOnly={planOnly} />
              : <RequestMessage status={status} retry={retry} subject="los entrenamientos" />}
          </>
        )}
      </main>
    </>
  )
}
