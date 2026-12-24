import { API_BASE_URL, CHAT_ENDPOINT, UPLOAD_ENDPOINT } from './config';

// POST /api/chat -> { answer, citations, workflow_trace, thread_id }
export async function callChatAPI(payload) {
  const res = await fetch(API_BASE_URL + CHAT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

// POST /api/upload -> { status, filename, chunks_ingested }
export async function callUploadAPI(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(API_BASE_URL + UPLOAD_ENDPOINT, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
