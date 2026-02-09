import mongoose from 'mongoose';

const OutboxSchema = new mongoose.Schema({
  aggregateId: String,
  payload: Object,
  status: { type: String, enum: ['PENDING', 'PROCESSED'], default: 'PENDING' },
  createdAt: { type: Date, default: Date.now }
});

export const Outbox = mongoose.model('Outbox', OutboxSchema);