// Teks saat Service tidak bisa dihubungi.
export const NETWORK_MESSAGE =
  "Can't connect right now. Check your internet and try again.";

// Teks saat Service gagal tanpa mengirim pesan.
export const SERVER_MESSAGE =
  "Something went wrong on our side. Try again in a bit.";

// Error aplikasi yang membawa kode status dan pesan per kolom.
export class AppError extends Error {
  // Pesan per kolom dari balasan 422.
  constructor(
    message,
    statusCode = 500,
    code = "INTERNAL_ERROR",
    fieldErrors = null,
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
    // Isi pertanyaan Konfirmasi.
    this.confirm = null;
  }

  // Ubah error apa pun jadi AppError.
  static from(error, fallbackMessage = SERVER_MESSAGE) {
    if (error instanceof AppError) {
      return error;
    }
    let message = fallbackMessage;
    if (error && error.message) {
      message = error.message;
    }
    return new AppError(message, 500, "INTERNAL_ERROR");
  }

  // Pilih jenis error dari kode status HTTP.
  static fromHttpStatus(message, statusCode = 500, fieldErrors = null) {
    if (statusCode === 0) {
      return AppError.network(message);
    }
    if (statusCode === 400) {
      return AppError.badRequest(message);
    }
    if (statusCode === 401) {
      return AppError.unauthorized(message);
    }
    if (statusCode === 403) {
      return AppError.forbidden(message);
    }
    if (statusCode === 404) {
      return AppError.notFound(message);
    }
    if (statusCode === 422) {
      return AppError.validation(message, fieldErrors);
    }
    // Cek balasan Konfirmasi.
    if (statusCode === 409 && fieldErrors && fieldErrors.confirm) {
      return AppError.needsConfirm(message, fieldErrors.confirm);
    }
    return new AppError(message, statusCode, "SERVER_ERROR");
  }

  // Pertanyaan Konfirmasi dari Service.
  static needsConfirm(message, confirm) {
    const error = new AppError(message, 409, "CONFIRM_REQUIRED");
    error.confirm = confirm;
    return error;
  }

  // Isian salah (400).
  static badRequest(message, code = "BAD_REQUEST") {
    return new AppError(message, 400, code);
  }

  // Sesi habis atau email/password salah (401).
  static unauthorized(message = "Please log in again.", code = "UNAUTHORIZED") {
    return new AppError(message, 401, code);
  }

  // Tidak boleh melakukan aksi ini (403).
  static forbidden(message = "You can't do this.", code = "FORBIDDEN") {
    return new AppError(message, 403, code);
  }

  // Data tidak ditemukan (404).
  static notFound(message = "We couldn't find it.", code = "NOT_FOUND") {
    return new AppError(message, 404, code);
  }

  // Service gagal (500).
  static internal(message = SERVER_MESSAGE, code = "INTERNAL_ERROR") {
    return new AppError(message, 500, code);
  }

  // Isian ditolak Service, dengan pesan per kolom (422).
  static validation(message, fieldErrors = null, code = "VALIDATION_ERROR") {
    return new AppError(message, 422, code, fieldErrors);
  }

  // Service tidak bisa dihubungi.
  static network(message = NETWORK_MESSAGE, code = "NETWORK_ERROR") {
    return new AppError(message, 0, code);
  }
}
