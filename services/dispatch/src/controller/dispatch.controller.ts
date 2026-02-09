export class DispatchController {
  constructor(private redisService: RedisService) {}

  async assignOrder(req: Request, res: Response) {
    const { orderId, vehicleId } = req.body;
    const state = await this.redisService.getSolution();

    // Logic: Remove from unassigned, add to vehicle route
    const newUnassigned = state.unassigned_orders.filter(id => id !== orderId);
    let vehicleFound = false;
    
    const newAssignments = state.assignments.map(a => {
      if (a.vehicle_id === vehicleId) {
        vehicleFound = true;
        return { ...a, route: [...a.route, orderId] };
      }
      return a;
    });

    if (!vehicleFound) {
      newAssignments.push({ vehicle_id: vehicleId, route: [orderId] });
    }

    const newState = { assignments: newAssignments, unassigned_orders: newUnassigned };
    await this.redisService.saveSolution(newState);
    
    return res.status(200).json(newState);
  }
}