describe('ResumeAI core flows', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
  })

  it('loads the home page and navigates to docs', () => {
    cy.visit('/')
    cy.contains('Your story,').should('be.visible')
    cy.contains('button', 'Documentation').click()
    cy.url().should('include', '/docs')
    cy.contains('Getting started').should('be.visible')
  })

  it('opens the editor and updates resume content', () => {
    cy.visit('/resume')
    cy.contains('Live preview').should('be.visible')

    cy.contains('label', 'First name').find('input').clear().type('Jordan')
    cy.contains('label', 'Last name').find('input').clear().type('Lee')

    cy.get('#resume-preview').should('contain', 'Jordan')
    cy.get('#resume-preview').should('contain', 'Lee')
  })

  it('switches template in the editor', () => {
    cy.visit('/resume')
    cy.contains('button', 'Design').click()
    cy.contains('Resume templates').should('be.visible')
    cy.contains('button', 'Minimal').click()
    cy.contains('Minimal template').should('exist')
  })

  it('exports PDF via print window', () => {
    cy.visit('/resume', {
      onBeforeLoad(win) {
        cy.stub(win, 'open')
          .returns({
            document: { write: () => {}, close: () => {} },
            focus: () => {},
            print: () => {},
            close: () => {},
          })
          .as('windowOpen')
      },
    })

    cy.contains('button', 'Download').click()
    cy.get('@windowOpen').should('have.been.called')
  })
})
