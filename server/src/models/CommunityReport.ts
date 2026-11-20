import mongoose, { Schema, Document } from 'mongoose';

export interface ICommunityReport extends Document {
  title: string;
  pollutionType: 'dust_construction' | 'garbage_burning' | 'crop_burning' | 'industrial_smoke' | 'vehicle_idling' | 'odor_chemical';
  description: string;
  locationName: string;
  latitude: number;
  longitude: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  reporterAlias: string;
  status: 'citizen_reported' | 'community_verified' | 'resolved';
  upvotes: number;
  createdAt: Date;
}

const CommunityReportSchema = new Schema<ICommunityReport>(
  {
    title: { type: String, required: true, trim: true },
    pollutionType: {
      type: String,
      required: true,
      enum: ['dust_construction', 'garbage_burning', 'crop_burning', 'industrial_smoke', 'vehicle_idling', 'odor_chemical'],
    },
    description: { type: String, required: true, trim: true },
    locationName: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    severity: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    reporterAlias: { type: String, default: 'Concerned Citizen' },
    status: {
      type: String,
      enum: ['citizen_reported', 'community_verified', 'resolved'],
      default: 'citizen_reported',
    },
    upvotes: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const CommunityReport = mongoose.model<ICommunityReport>('CommunityReport', CommunityReportSchema);
