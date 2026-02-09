export class DispatchService {
    constructor(private mongo: MongoRepo, private redis: RedisService) {}

    async savePlan(solution: any) {
        const session = await this.mongo.startSession();
        session.startTransaction();

        try {
        // 1. Update the Durable State
        await this.mongo.updateSolution(solution, { session });

        // 2. Create an Outbox entry for other services (Reporting/Analysis)
        await Outbox.create([{
            aggregateId: 'current_solution',
            payload: solution,
            type: 'PLAN_SAVED'
        }], { session });

        // 3. Update Redis Hot State
        await this.redis.set('current_solution', JSON.stringify(solution));

        await session.commitTransaction();
        } catch (error) {
        await session.abortTransaction();
        throw error;
        } finally {
        session.endSession();
        }
    }
}