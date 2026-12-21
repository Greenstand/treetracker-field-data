require('dotenv').config();
const request = require('supertest');
const server = require('../server/app');
const { expect } = require('chai');
const { knex, knexLegacyDB } = require('../server/infra/database/knex');
const { walletRegistrationObject } = require('./wallet-registration-api.spec');
const {
  deviceConfigurationObject,
} = require('./device-configuration-api.spec');
const { clearDB } = require('./clear-db');

const sessionObject = {
  id: '25dcb2bb-d151-455a-92dd-2f5d62e69ac6',
  device_configuration_id: deviceConfigurationObject.id,
  originating_wallet_registration_id: walletRegistrationObject.id,
  target_wallet: 'target_wallet',
  check_in_photo_url: 'https://picsum.photos/200',
  track_url: 'https://picsum.photos/200',
  bulk_pack_file_name: 'bulk_pack_file_name',
  organization: 'organization',
  start_time: new Date().toISOString(),
  bulk_pack_version: 'v2',
};

describe('Session', () => {
  before(async () => {
    await clearDB(knex, knexLegacyDB);
    await knex('device_configuration').insert({
      ...deviceConfigurationObject,
      created_at: new Date(),
    });
    await knex('wallet_registration').insert(walletRegistrationObject);
  });

  it(`Session should be successfully added`, function (done) {
    request(server)
      .post(`/session`)
      .send(sessionObject)
      .set('Accept', 'application/json')
      .expect(201)
      .end(function (err, res) {
        if (err) return done(err);
        expect(res.body.id).to.eql(sessionObject.id);
        return done();
      });
  });

  it(`Should handle duplicates`, function (done) {
    request(server)
      .post(`/session`)
      .send(sessionObject)
      .set('Accept', 'application/json')
      .expect(200)
      .end(function (err, res) {
        expect(res.body.id).to.eql(sessionObject.id);
        if (err) return done(err);
        return done();
      });
  });

  it('Added session should be persisted', async function () {
    const response = await request(server).get(`/session`).expect(200);

    expect(
      response.body.sessions.some((session) => session.id === sessionObject.id),
    ).to.equal(true);

    const singleGetResponse = await request(server)
      .get(`/session/${sessionObject.id}`)
      .expect(200);

    expect(singleGetResponse.body.id).to.equal(sessionObject.id);
  });

  [
    { sent: '178', stored: '178' },
    { sent: 178, stored: '178' },
    { sent: '9'.repeat(300), stored: '9'.repeat(300) },
    { sent: null, stored: null },
  ].forEach(({ sent, stored }, i) => {
    const label = `${typeof sent} ${String(sent).slice(0, 10)}`;
    it(`Should store organization_id sent as ${label}`, async function () {
      const orgSession = {
        ...sessionObject,
        id: `a1b2c3d4-0000-4000-8000-00000000001${i}`,
        organization_id: sent,
      };
      await request(server).post(`/session`).send(orgSession).expect(201);

      const res = await request(server)
        .get(`/session/${orgSession.id}`)
        .expect(200);
      expect(res.body.organization_id).to.equal(stored);
    });
  });

  it('Should still accept a session without organization_id', async function () {
    await request(server)
      .post(`/session`)
      .send({ ...sessionObject, id: 'a1b2c3d4-0000-4000-8000-000000000002' })
      .expect(201);
  });
});

module.exports = { sessionObject };
