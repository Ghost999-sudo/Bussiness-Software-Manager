import api from './api'

/**
 * Send a business question to the AI assistant.
 * The backend should have access to live business data to answer accurately.
 * @param {string} question
 * @returns {Promise<{answer: string}>}
 */
export const askAI = (question) =>
  api.post('/ai/query', { question }).then((res) => res.data)

/**
 * Get proactive AI insights (called on dashboard load).
 * @returns {Promise<{insights: string[]}>}
 */
export const getInsights = () =>
  api.get('/ai/insights').then((res) => res.data)
