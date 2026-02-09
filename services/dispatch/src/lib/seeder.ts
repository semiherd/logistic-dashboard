import fs from 'fs';
import { redis } from './redis';
import { Order, Vehicle, Solution } from '../models';

export async function seedIfEmpty() {
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const orders = JSON.parse(fs.readFileSync('../../seeds/orders.json', 'utf-8'));
    const vehicles = JSON.parse(fs.readFileSync('../../seeds/vehicles.json', 'utf-8'));
    const initialSolution = JSON.parse(fs.readFileSync('../../seeds/solution.json', 'utf-8'));

    await Order.insertMany(orders);
    await Vehicle.insertMany(vehicles);
    
    // Crucial: Set the Redis Hot State
    await redis.set('current_solution', JSON.stringify(initialSolution));
    console.log("✅ Database and Redis seeded successfully!");
  }
}