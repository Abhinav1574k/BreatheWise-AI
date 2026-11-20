import mongoose, { Schema, Document } from 'mongoose';

export interface IAirQualityCache extends Document {
  cacheKey: string;
  latitude: number;
  longitude: number;
  locationName: string;
  provider: string;
  dataType: string;
  payload: any;
  createdAt: Date;
}

const AirQualityCacheSchema = new Schema<IAirQualityCache>(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    locationName: { type: String, required: true },
    provider: { type: String, default: 'open-meteo' },
    dataType: { type: String, default: 'Model-Based Atmospheric Estimation' },
    payload: { type: Schema.Types.Mixed, required: true },
    createdAt: { type: Date, default: Date.now, expires: 900 }, // 15 minutes TTL
  },
  { timestamps: false }
);

export const AirQualityCache = mongoose.model<IAirQualityCache>('AirQualityCache', AirQualityCacheSchema);
