function endpoint(path) {
  return new URL(path, window.location.href)
}

export async function getWorkouts(signal) {
  const response = await fetch(endpoint('api/workouts'), { signal })
  if (!response.ok) throw new Error('Error REST')
  return response.json()
}

export async function getWorkoutDetail(id, signal) {
  const response = await fetch(endpoint('api/graphql'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      operationName: 'WorkoutDetail',
      query: `query WorkoutDetail($id: ID!) {
        workout(id: $id) {
          id
          calories
          exercises { name reps }
        }
      }`,
      variables: { id },
    }),
    signal,
  })

  if (!response.ok) throw new Error('Error HTTP de GraphQL')
  const { data, errors } = await response.json()
  if (errors?.length) throw new Error('Error GraphQL')
  return data?.workout ?? null
}
