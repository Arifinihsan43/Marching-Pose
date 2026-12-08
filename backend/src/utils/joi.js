import Joi from 'joi';

// Tanggal kalender (tanpa jam) sebagai string "YYYY-MM-DD".
// Sengaja tidak memakai Joi.date() agar tidak berubah jadi Date JS yang bisa bergeser zona waktu.
export const dateOnly = Joi.string()
  .pattern(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/)
  .messages({ 'string.pattern.base': '{{#label}} harus berformat YYYY-MM-DD' });

export const id = Joi.number().integer().min(1);
export const idParam = Joi.object({ id: id.required() });

export const email = Joi.string().trim().lowercase().max(150).email({ tlds: { allow: false } });
export const phoneWa = Joi.string().trim().pattern(/^[0-9+\-\s]{8,25}$/)
  .messages({ 'string.pattern.base': '{{#label}} harus berupa nomor telepon/WhatsApp yang valid' });
export const money = Joi.number().min(0).max(9999999999.99).precision(2);

export const pageQuery = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
};
