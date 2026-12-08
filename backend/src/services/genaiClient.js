// Klien HTTP ke layanan Gen AI (FastAPI). Hanya backend yang memanggil layanan ini,
// agar API key & URL tidak pernah terlihat di frontend (lihat genAI/docs/api_contract.md).
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

// Pesan untuk pengguna per kode error dari layanan Gen AI.
const USER_MESSAGES = {
  INVALID_INPUT: 'Pesan tidak boleh kosong atau lebih dari 500 karakter.',
  LLM_QUOTA_EXCEEDED: 'Asisten sedang sibuk, coba lagi beberapa menit lagi.',
  LLM_UNAVAILABLE: 'Asisten AI sedang tidak tersedia. Silakan coba lagi nanti.',
  MODEL_NOT_LOADED: 'Asisten AI sedang tidak tersedia. Silakan coba lagi nanti.',
  LLM_TIMEOUT: 'Asisten lambat merespons, silakan coba lagi.',
};

async function post(path, body) {
  if (!env.genaiBaseUrl) {
    throw new ApiError(503, 'GENAI_NOT_CONFIGURED', 'Asisten AI belum dikonfigurasi.');
  }

  let res;
  try {
    res = await fetch(`${env.genaiBaseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': env.genaiApiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(env.genaiTimeoutMs),
    });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      throw new ApiError(504, 'GENAI_TIMEOUT', 'Asisten lambat merespons, silakan coba lagi.');
    }
    throw new ApiError(503, 'GENAI_UNAVAILABLE', 'Asisten AI sedang tidak tersedia. Silakan coba lagi nanti.');
  }

  const data = await res.json().catch(() => null);
  if (res.ok && data) return data;

  const code = data?.error?.code || 'GENAI_ERROR';
  if (res.status === 401) {
    // Salah konfigurasi GENAI_API_KEY: jangan tampilkan detailnya ke pengguna.
    console.error('[genai] X-API-Key ditolak layanan Gen AI. Periksa GENAI_API_KEY.');
    throw new ApiError(503, 'GENAI_UNAVAILABLE', USER_MESSAGES.LLM_UNAVAILABLE);
  }
  const status = [422, 429, 503, 504].includes(res.status) ? res.status : 502;
  throw new ApiError(status, code, USER_MESSAGES[code] || 'Asisten AI sedang bermasalah. Silakan coba lagi nanti.');
}

export const chatCustomer = (message, sessionId) =>
  post('/api/v1/chat/customer', { message, session_id: sessionId ?? null });

export const chatOwner = (question, salesContext) =>
  post('/api/v1/chat/owner', { question, sales_context: salesContext });

export const predictIntent = (text) => post('/api/v1/predict-intent', { text });
