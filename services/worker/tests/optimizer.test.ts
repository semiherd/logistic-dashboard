import { RouteOptimizer } from '../src/logic/optimizer';

describe('RouteOptimizer Logic', () => {
  it('should return a shuffled sequence of the same orders', async () => {
    const optimizer = new RouteOptimizer();
    const originalRoute = ['o_101', 'o_102', 'o_103', 'o_104'];
    
    const optimizedRoute = await optimizer.optimize(originalRoute);
    
    expect(optimizedRoute).toHaveLength(originalRoute.length);
    expect(optimizedRoute).toEqual(expect.arrayContaining(originalRoute));
  });
});