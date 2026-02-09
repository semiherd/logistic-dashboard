it('should unassign all orders when a vehicle is deleted', async () => {
  const mockState = {
    assignments: [{ vehicle_id: 'v_001', route: ['o_101'] }],
    unassigned_orders: []
  };
  
  const result = MasterDataLogic.deleteVehicle(mockState, 'v_001');
  
  expect(result.assignments).toHaveLength(0);
  expect(result.unassigned_orders).toContain('o_101');
});