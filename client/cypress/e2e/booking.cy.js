describe('Travel Office Booking Flow', () => {
  it('allows a user to view tours, select one, and inspect booking controls', () => {
    // 1. Visit the tours page
    cy.visit('http://localhost:5173/tours');

    // 2. Verify that tour cards are rendered on the page
    cy.contains('Explore Tours').should('be.visible');

    // 3. Click on the first available tour card
    cy.contains('Amboseli').click();

    // 4. Verify we navigated to the tour details page
    cy.url().should('include', '/tours/');

    // 5. Verify booking controls load and are interactive
    cy.get('input[type="number"]').first().should('be.visible').clear().type('2');
    cy.contains(/book|checkout|reserve/i).should('be.visible');
  });

  it('keeps booking unconfirmed when Stripe checkout is canceled', () => {
    cy.visit('http://localhost:5173/bookings?canceled=true');
    cy.contains(/cancel|pending/i).should('be.visible');
    cy.contains(/confirmed/i).should('not.exist');
  });
});