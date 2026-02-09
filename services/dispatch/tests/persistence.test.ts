import { PersistenceService } from '../src/services/persistence.service';

describe('PersistenceService', () => {
    it('should rollback transaction if outbox entry fails', async () => {
        const session = { startTransaction: vi.fn(), abortTransaction: vi.fn() };
        mockMongo.startSession.mockResolvedValue(session);
        
        // Force an error on the second step
        mockMongo.updateSolution.mockResolvedValue(true);
        mockMongo.createOutboxEntry.mockRejectedValue(new Error("Disk Full"));

        await expect(service.saveCurrentDraft()).rejects.toThrow("Disk Full");
        expect(session.abortTransaction).toHaveBeenCalled(); // Verification of "Better" logic
    });
});