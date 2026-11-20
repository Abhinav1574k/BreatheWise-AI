import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: any;
}

export interface IAIConversation extends Document {
  sessionId: string;
  userId?: string;
  locationContext?: {
    name: string;
    latitude: number;
    longitude: number;
    aqi?: number;
    category?: string;
    dominantPollutant?: string;
  };
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const AIConversationSchema = new Schema<IAIConversation>(
  {
    sessionId: { type: String, required: true, index: true },
    userId: { type: String, index: true },
    locationContext: {
      name: { type: String },
      latitude: { type: Number },
      longitude: { type: Number },
      aqi: { type: Number },
      category: { type: String },
      dominantPollutant: { type: String },
    },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        metadata: { type: Schema.Types.Mixed },
      },
    ],
  },
  { timestamps: true }
);

export const AIConversation = mongoose.model<IAIConversation>('AIConversation', AIConversationSchema);
