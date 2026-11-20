import { Request, Response } from 'express';
import { 
  generateAIRecommendations, 
  chatWithAICompanion 
} from '../services/geminiService.js';
import { AIConversation } from '../models/AIConversation.js';
import { isDbConnected } from '../db/index.js';

export async function handleAIRecommendations(req: Request, res: Response) {
  try {
    const { locationName, aqiData, userPreferences } = req.body;

    if (!locationName || !aqiData) {
      return res.status(400).json({ success: false, error: 'locationName and aqiData are required' });
    }

    const recommendations = await generateAIRecommendations(locationName, aqiData, userPreferences);
    return res.json({ success: true, data: recommendations });
  } catch (error: any) {
    console.error('[AIController] Error generating recommendations:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function handleAIChat(req: Request, res: Response) {
  try {
    const { message, locationName, aqiData, userPreferences, chatHistory, sessionId, userId } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, error: 'A valid message string is required' });
    }

    const chatResult = await chatWithAICompanion(
      message,
      locationName || 'Current Location',
      aqiData,
      userPreferences,
      chatHistory || []
    );

    // Persist conversation if Mongo is available
    if (isDbConnected() && sessionId) {
      try {
        await AIConversation.findOneAndUpdate(
          { sessionId },
          {
            sessionId,
            userId,
            locationContext: {
              name: locationName,
              aqi: aqiData?.aqi,
              category: aqiData?.category,
              dominantPollutant: aqiData?.dominantPollutantName,
            },
            $push: {
              messages: [
                { role: 'user', content: message, timestamp: new Date() },
                { role: 'assistant', content: chatResult.reply, timestamp: new Date(), metadata: { isFallback: chatResult.isFallback } },
              ],
            },
          },
          { upsert: true }
        );
      } catch (err: any) {
        console.warn('[AIController] Could not persist AI conversation:', err.message);
      }
    }

    return res.json({
      success: true,
      data: {
        reply: chatResult.reply,
        isFallback: chatResult.isFallback,
        source: chatResult.source,
        model: chatResult.model,
        citations: chatResult.citations,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('[AIController] Error handling chat:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
