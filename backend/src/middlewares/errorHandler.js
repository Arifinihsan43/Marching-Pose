import { ApiError } from '../utils/ApiError.js';
import { isProd } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`));
}

// Kode error PostgreSQL yang sering muncul -> pesan yang jelas bagi pengguna.
function fromPostgres(err) {
  switch (err.code) {
    case '23505':
      return ApiError.conflict('Data sudah terdaftar.');
    case '23503':
      return ApiError.badRequest('Data terkait tidak ditemukan atau masih dipakai data lain.');
    case '23514':
    case '22P02':
      return ApiError.badRequest('Format data tidak valid.');
    default:
      return null;
  }
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let apiErr = err instanceof ApiError ? err : fromPostgres(err);

  if (!apiErr && err.type === 'entity.parse.failed') {
    apiErr = ApiError.badRequest('Body harus berupa JSON yang valid.');
  }
  if (!apiErr) {
    console.error(err);
    apiErr = new ApiError(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server. Silakan coba lagi.');
    if (!isProd) apiErr.details = [{ message: err.message }];
  }

  const body = { error: { code: apiErr.code, message: apiErr.message } };
  if (apiErr.details) body.error.details = apiErr.details;
  res.status(apiErr.status).json(body);
}
