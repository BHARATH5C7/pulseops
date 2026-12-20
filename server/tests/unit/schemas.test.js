const {
  registerSchema,
  incidentSchema,
  deploymentSchema,
  incidentQuerySchema,
} = require('../../src/validators/schemas');

const id = '64b7f0c2a1b2c3d4e5f60718';

describe('registerSchema', () => {
  it('accepts valid input', () => {
    expect(registerSchema.safeParse({ name: 'Asha', email: 'a@b.com', password: 'longenough' }).success).toBe(true);
  });
  it('rejects a short password and a bad email', () => {
    const r = registerSchema.safeParse({ name: 'Asha', email: 'nope', password: 'short' });
    expect(r.success).toBe(false);
    expect(r.error.issues.map((i) => i.path[0])).toEqual(expect.arrayContaining(['email', 'password']));
  });
});

describe('incidentSchema', () => {
  it('rejects an invalid severity or service id', () => {
    expect(incidentSchema.safeParse({ service: id, title: 'DB down', severity: 'SEV9' }).success).toBe(false);
    expect(incidentSchema.safeParse({ service: 'abc', title: 'DB down', severity: 'SEV1' }).success).toBe(false);
  });
  it('defaults the description', () => {
    const r = incidentSchema.parse({ service: id, title: 'DB down', severity: 'SEV1' });
    expect(r.description).toBe('');
  });
});

describe('deploymentSchema', () => {
  it('requires a version and a known status', () => {
    expect(deploymentSchema.safeParse({ service: id, version: '', status: 'success' }).success).toBe(false);
    expect(deploymentSchema.safeParse({ service: id, version: 'v1', status: 'done' }).success).toBe(false);
  });
});

describe('incidentQuerySchema', () => {
  it('coerces pagination strings and applies defaults', () => {
    expect(incidentQuerySchema.parse({ page: '2', limit: '5' })).toMatchObject({ page: 2, limit: 5 });
    expect(incidentQuerySchema.parse({})).toMatchObject({ page: 1, limit: 10 });
  });
  it('caps the page size', () => {
    expect(incidentQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
  });
});
