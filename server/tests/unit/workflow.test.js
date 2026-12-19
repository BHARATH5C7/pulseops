const { canTransition } = require('../../src/utils/incidentWorkflow');

describe('incident status transitions', () => {
  it.each([
    ['open', 'investigating'],
    ['open', 'resolved'],
    ['investigating', 'resolved'],
    ['investigating', 'open'],
    ['resolved', 'investigating'],
  ])('allows %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  it.each([
    ['resolved', 'open'],
    ['open', 'open'],
    ['resolved', 'resolved'],
    ['open', 'closed'],
    ['unknown', 'open'],
  ])('rejects %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(false);
  });
});
