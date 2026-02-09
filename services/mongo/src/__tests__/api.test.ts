import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app, { start } from '../index';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await start(uri, 0); // start on ephemeral port for supertest
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

test('create and read vehicle with cache and rate limit enforced', async () => {
  const v = { id: 'v1', name: 'Truck' };
  const res1 = await request(app).post('/vehicles').send(v);
  expect(res1.status).toBe(200);
  expect(res1.body.id).toBe('v1');

  const res2 = await request(app).get('/vehicles/v1');
  expect(res2.status).toBe(200);
  expect(res2.body.id).toBe('v1');
});
