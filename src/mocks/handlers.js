import { graphql, http, HttpResponse } from 'msw'
import { workouts } from './data.js'

export const handlers = [
  http.get('*/api/workouts', () => {
    return HttpResponse.json(
      workouts.map(({ id, title, category, duration }) => ({ id, title, category, duration })),
    )
  }),
  graphql.link('*/api/graphql').query('WorkoutDetail', ({ variables }) => {
    const workout = workouts.find(({ id }) => id === variables.id)
    return HttpResponse.json({
      data: {
        workout: workout
          ? { id: workout.id, calories: workout.calories, exercises: workout.exercises }
          : null,
      },
    })
  }),
]
