import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  isGuest: boolean;
  savedLocations: Array<{
    name: string;
    latitude: number;
    longitude: number;
    isDefault?: boolean;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, default: 'Eco Citizen' },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    passwordHash: { type: String, select: false },
    isGuest: { type: Boolean, default: true },
    savedLocations: [
      {
        name: { type: String, required: true },
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        isDefault: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
