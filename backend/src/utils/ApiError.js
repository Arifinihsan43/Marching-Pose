// Error yang sengaja dilempar dan dikirim ke client dengan format:
// { "error": { "code": "...", "message": "...", "details": [...] } }
// Format ini sama dengan layanan Gen AI agar frontend cukup punya satu penangan error.
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) {
    return new ApiError(400, 'INVALID_INPUT', message, details);
  }
  static unauthorized(message = 'Silakan login terlebih dahulu.') {
    return new ApiError(401, 'UNAUTHORIZED', message);
  }
  static forbidden(message = 'Anda tidak memiliki akses ke fitur ini.') {
    return new ApiError(403, 'FORBIDDEN', message);
  }
  static notFound(message = 'Data tidak ditemukan.') {
    return new ApiError(404, 'NOT_FOUND', message);
  }
  static conflict(message) {
    return new ApiError(409, 'CONFLICT', message);
  }
}
