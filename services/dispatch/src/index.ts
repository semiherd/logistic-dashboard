async function bootstrap() {
  await mongoose.connect(process.env.MONGO_URI!);
  
  const count = await Order.countDocuments();
  if (count === 0) {
    console.log("🌱 Seeding database...");
    const orders = JSON.parse(fs.readFileSync('./seeds/orders.json', 'utf-8'));
    const vehicles = JSON.parse(fs.readFileSync('./seeds/vehicles.json', 'utf-8'));
    
    await Order.insertMany(orders);
    await Vehicle.insertMany(vehicles);
    
    // Hydrate Redis from the "Solution" seed
    const solution = JSON.parse(fs.readFileSync('./seeds/solution.json', 'utf-8'));
    await redis.set('current_solution', JSON.stringify(solution));
  }
}