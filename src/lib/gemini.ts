import { GoogleGenerativeAI } from '@google/generative-ai'

let _client: GoogleGenerativeAI | null = null

export function getGeminiClient(): GoogleGenerativeAI {
  if (!_client) {
    if (!process.env.GOOGLE_GENERATIVE_AI_KEY) {
      throw new Error('GOOGLE_GENERATIVE_AI_KEY is not set')
    }
    _client = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_KEY)
  }
  return _client
}

export function getGeminiModel(modelName = 'gemini-3-flash-preview') {
  return getGeminiClient().getGenerativeModel({ model: modelName })
}
