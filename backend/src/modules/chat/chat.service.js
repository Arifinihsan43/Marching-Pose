import crypto from 'node:crypto';
import { query } from '../../db/pool.js';
import * as genai from '../../services/genaiClient.js';
import { getSummary } from '../reports/reports.service.js';

/**
 * Memetakan respons layanan Gen AI ke chatbot_logs.topic_category:
 * catalog | operating_hours | order_flow | fallback_wa (null untuk sapaan/penolakan).
 */
export function topicOf(res) {
  if (!res || res.handoff || res.fallback) return 'fallback_wa';
  if (res.intent === 'pemesanan') return 'order_flow';
  if (res.route !== 'rag') return null;
  if (res.sources?.some((s) => s.source === 'profil')) return 'operating_hours';
  return 'catalog';
}

/** Kegagalan menyimpan log tidak boleh menggagalkan chat. */
async function log(sessionId, userMessage, botReply, topic) {
  try {
    await query(
      'INSERT INTO chatbot_logs (session_id, user_message, bot_reply, topic_category) VALUES ($1, $2, $3, $4)',
      [sessionId, userMessage, botReply, topic],
    );
  } catch (err) {
    console.error('[chatbot_logs] gagal menyimpan log:', err.message);
  }
}

/** Chatbot pelanggan. session_id dibuat jika frontend belum punya, lalu dikembalikan untuk pesan berikutnya. */
export async function chatCustomer({ message, session_id }) {
  const sessionId = session_id || crypto.randomUUID();
  try {
    const res = await genai.chatCustomer(message, sessionId);
    await log(sessionId, message, res.answer, topicOf(res));
    return { ...res, session_id: sessionId };
  } catch (err) {
    await log(sessionId, message, `[error ${err.code || 'INTERNAL_ERROR'}] ${err.message}`, 'fallback_wa');
    throw err;
  }
}

/**
 * Chatbot owner: angka dihitung real-time dari database, Gemini hanya merangkai penjelasan.
 * Tidak dicatat ke chatbot_logs karena tabel itu khusus chatbot pelanggan.
 */
export async function chatOwner({ question }) {
  const salesContext = await getSummary();
  return genai.chatOwner(question, salesContext);
}
