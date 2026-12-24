// Values come from Frontend/.env (see .env.example); defaults match local dev.
const env = import.meta.env || {};

export const API_BASE_URL = env.VITE_API_BASE_URL || 'http://localhost:8000';
export const CHAT_ENDPOINT = env.VITE_CHAT_ENDPOINT || '/api/chat';
export const UPLOAD_ENDPOINT = env.VITE_UPLOAD_ENDPOINT || '/api/upload';
export const MODEL_NAME = env.VITE_MODEL_NAME || 'gemini-3.5-flash-lite';
export const INDEX_NAME = env.VITE_INDEX_NAME || 'rag-index';
export const DEFAULT_QUERY =
  env.VITE_DEFAULT_QUERY || 'What are leave policies and what are the latest LangGraph updates?';
