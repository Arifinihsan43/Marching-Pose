import { ApiError } from '../utils/ApiError.js';

/**
 * Validasi request dengan Joi. Contoh: validate({ body: schema, query: schema, params: schema })
 * Hasil yang sudah dibersihkan disimpan di req.valid.body / req.valid.query / req.valid.params
 * (di Express 5, req.query bersifat read-only).
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  const details = [];
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const { value, error } = schemas[part].validate(req[part] ?? {}, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });
    if (error) {
      details.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
    } else {
      req.valid[part] = value;
    }
  }
  if (details.length) {
    return next(ApiError.badRequest('Data yang dikirim tidak valid.', details));
  }
  next();
};
