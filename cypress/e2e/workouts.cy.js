describe('Ritmo', () => {
  it('muestra el listado REST y permite filtrar entrenamientos', () => {
    cy.visit('/')
    cy.get('article').should('have.length', 4)
    cy.get('select').select('Cardio')
    cy.get('article').should('have.length', 1).and('contain.text', 'Cardio activo')
    cy.get('select').select('Todas')
    cy.get('article').should('have.length', 4)
  })

  it('abre un detalle GraphQL y vuelve al catálogo', () => {
    cy.visit('/')
    cy.get('[aria-label="Ver detalle de Fuerza total"]').click()
    cy.contains('h1', 'Fuerza total').should('be.visible')
    cy.contains('280 kcal estimadas').should('be.visible')
    cy.contains('li', 'Sentadillas').should('contain.text', '3 × 12')
    cy.contains('a', 'Volver a entrenamientos').click()
    cy.get('article').should('have.length', 4)
  })

  it('guarda un entrenamiento y conserva su progreso después de recargar', () => {
    cy.visit('/')
    cy.get('[aria-label="Ver detalle de Cardio activo"]').click()
    cy.contains('button', 'Agregar a mi plan').click()
    cy.contains('button', 'Marcar como completado').click()
    cy.contains('a', 'Mi plan').click()
    cy.get('article').should('contain.text', 'Completado')
    cy.reload()
    cy.get('article').should('contain.text', 'Cardio activo').and('contain.text', 'Completado')
  })

  it('consulta un detalle directo y quita el entrenamiento del plan', () => {
    cy.viewport(375, 667)
    cy.visit('/#entrenamientos/movilidad-diaria')
    cy.document().its('documentElement.scrollWidth').should('be.lte', 375)
    cy.contains('li', 'Rotaciones de cadera').should('be.visible')
    cy.contains('button', 'Agregar a mi plan').click()
    cy.contains('a', 'Mi plan').click()
    cy.get('[aria-label="Ver detalle de Movilidad diaria"]').click()
    cy.contains('button', 'Quitar del plan').click()
    cy.contains('a', 'Mi plan').click()
    cy.contains('Tu plan está vacío.').should('be.visible')
  })
})
