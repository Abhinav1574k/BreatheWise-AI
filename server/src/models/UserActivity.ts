import mongoose, { Schema, Document } from 'mongoose';

export interface IUserActivity extends Document {
  userId: string;
  activityType: 'public_transit' | 'cycling' | 'walking' | 'carpooling' | 'remote_work' | 'tree_planted' | 'energy_conservation';
  quantity: number;
  unit: string;
  co2SavedKg: number;
  equivalentTrees: number;
  calculationMethod: string;
  notes?: string;
  createdAt: Date;
}

const UserActivitySchema = new Schema<IUserActivity>(
  {
    userId: { type: String, required: true, index: true },
    activityType: {
      type: String,
      required: true,
      enum: ['public_transit', 'cycling', 'walking', 'carpooling', 'remote_work', 'tree_planted', 'energy_conservation'],
    },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, default: 'km' },
    co2SavedKg: { type: Number, required: true, min: 0 },
    equivalentTrees: { type: Number, required: true, default: 0 },
    calculationMethod: { type: String, required: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const UserActivity = mongoose.model<IUserActivity>('UserActivity', UserActivitySchema);
