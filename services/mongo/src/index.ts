import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import bodyParser from 'body-parser';

const app = express();
app.use(bodyParser.json());

const limiter = rateLimit({ windowMs: 1000, max: 10 });
app.use(limiter);

// simple TTL cache using Map
const cache = new Map<string, { value: any; expiresAt: number }>();
function setCache(key: string, value: any, ttl = 30_000) {
  cache.set(key, { value, expiresAt: Date.now() + ttl });
}
function getCache(key: string) {
  const e = cache.get(key);
  if (!e) return undefined;
  if (Date.now() > e.expiresAt) { cache.delete(key); return undefined; }
  return e.value;
}
function delCache(key: string) { cache.delete(key); }

const vehicleSchema = new mongoose.Schema({ id: String, name: String, capacity_kg: Number });
const Vehicle = mongoose.model('Vehicle', vehicleSchema);

app.get('/vehicles/:id', async (req, res) => {
  const id = req.params.id;
  const key = `vehicle:${id}`;
  const fromCache = getCache(key);
  if (fromCache) return res.json(fromCache);
  const v = await Vehicle.findOne({ id }).lean();
  setCache(key, v);
  return res.json(v);
});

app.post('/vehicles', async (req, res) => {
  const v = await Vehicle.create(req.body);
  delCache(`vehicle:${v.id}`);
  return res.json(v);
});

app.put('/vehicles/:id', async (req, res) => {
  const id = req.params.id;
  const updated = await Vehicle.findOneAndUpdate({ id }, req.body, { new: true });
  delCache(`vehicle:${id}`);
  return res.json(updated);
});

app.delete('/vehicles/:id', async (req, res) => {
  const id = req.params.id;
  await Vehicle.deleteOne({ id });
  delCache(`vehicle:${id}`);
  return res.json({ success: true });
});

export async function start(mongoUri?: string, port = 4100) {
  const uri = mongoUri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mongo-api';
  await mongoose.connect(uri);
  return new Promise<void>((resolve) => {
    app.listen(port, () => {
      console.log('mongo-api listening', port);
      resolve();
    });
  });
}

if (require.main === module) start();

export default app;
