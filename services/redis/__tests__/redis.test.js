const express = require('express');
const request = require('supertest');
const { createRedisRouter } = require('../routes/redis');

describe('redis api', () => {
  test('get/set/xadd', async () => {
    const fakeRedis = {
      store: new Map(),
      get: jest.fn(async (k) => fakeRedis.store.get(k)),
      set: jest.fn(async (k, v) => { fakeRedis.store.set(k, v); return 'OK'; }),
      xadd: jest.fn(async () => '1-0'),
    };
    const app = express();
    app.use(express.json());
    app.use('/api', createRedisRouter({ redis: fakeRedis }));

    await request(app).post('/api/set').send({ key: 'k1', value: 'v1' }).expect(200);
    const res = await request(app).get('/api/get').query({ key: 'k1' }).expect(200);
    expect(res.body.value).toBe('v1');
    await request(app).post('/api/xadd').send({ stream: 's', payload: { foo: 'bar' } }).expect(200);
    expect(fakeRedis.xadd).toHaveBeenCalled();
  });
});
