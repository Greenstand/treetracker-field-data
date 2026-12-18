const request = require('supertest');
const { expect } = require('chai');
const server = require('../server/app');

describe('Keycloak auth', () => {
  beforeEach(() => {
    process.env.KEYCLOAK_URL = 'http://localhost:1/keycloak';
    process.env.KEYCLOAK_REALM = 'treetracker';
  });

  afterEach(() => {
    delete process.env.KEYCLOAK_URL;
    delete process.env.KEYCLOAK_REALM;
  });

  it('should reject a read without a bearer token', async function () {
    const res = await request(server).get('/raw-captures').expect(401);

    expect(res.body.message).to.match(/Authorization header/);
  });

  it('should leave the swagger docs open', async function () {
    await request(server).get('/docs/').expect(200);
  });

  it('should leave the write routes open to the transformer', async function () {
    const res = await request(server)
      .post('/raw-captures')
      .set('content-type', 'application/json')
      .send({});

    expect(res.statusCode).to.not.eql(401);
  });
});
