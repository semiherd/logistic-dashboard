export class PersistenceService {
  constructor(
    private redis: RedisService, 
    private mongo: MongoRepo
  ) {}

  async saveCurrentDraft() {
    // 1. Fetch the volatile Hot State first
    const hotState = await this.redis.getSolution();
    if (!hotState) throw new Error("No hot state found to persist");

    // 2. Start a Transaction for Durable State
    const session = await this.mongo.startSession();
    session.startTransaction();

    try {
      // Update the primary record
      await this.mongo.updateSolution(hotState, { session });

      // This allows other services to know a save occurred
      await this.mongo.createOutboxEntry({
        type: 'PLAN_PERSISTED',
        payload: hotState,
        occurredAt: new Date()
      }, { session });

      // MongoDB is updated
      await session.commitTransaction();
      
      // 3. Mark the Hot State as "Clean" in Redis (optional metadata)
      await this.redis.setLastPersisted(new Date());

      return { success: true };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}