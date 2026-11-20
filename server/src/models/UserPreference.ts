import mongoose, { Schema, Document } from 'mongoose';

export interface IUserPreference extends Document {
  userId: string;
  sensitivity: 'none' | 'asthma_allergies' | 'children' | 'elderly' | 'athlete' | 'outdoor_worker';
  preferredExerciseTime: 'morning' | 'afternoon' | 'evening' | 'flexible';
  commuteMode: 'public_transit' | 'car' | 'two_wheeler' | 'cycling' | 'walking';
  householdProfile: {
    hasChildren: boolean;
    hasElderly: boolean;
    hasPets: boolean;
  };
  notificationSettings: {
    highPollutionAlert: boolean;
    dailyMorningBrief: boolean;
    thresholdAqi: number;
  };
  updatedAt: Date;
}

const UserPreferenceSchema = new Schema<IUserPreference>(
  {
    userId: { type: String, required: true, index: true },
    sensitivity: {
      type: String,
      enum: ['none', 'asthma_allergies', 'children', 'elderly', 'athlete', 'outdoor_worker'],
      default: 'none',
    },
    preferredExerciseTime: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'flexible'],
      default: 'morning',
    },
    commuteMode: {
      type: String,
      enum: ['public_transit', 'car', 'two_wheeler', 'cycling', 'walking'],
      default: 'public_transit',
    },
    householdProfile: {
      hasChildren: { type: Boolean, default: false },
      hasElderly: { type: Boolean, default: false },
      hasPets: { type: Boolean, default: false },
    },
    notificationSettings: {
      highPollutionAlert: { type: Boolean, default: true },
      dailyMorningBrief: { type: Boolean, default: true },
      thresholdAqi: { type: Number, default: 200 },
    },
  },
  { timestamps: true }
);

export const UserPreference = mongoose.model<IUserPreference>('UserPreference', UserPreferenceSchema);
