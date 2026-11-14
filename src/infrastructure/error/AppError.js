// Bentuk error yang dipakai seluruh aplikasi: pesan, kode status, dan pesan per kolom dari Service.

// Teks saat Service tidak bisa dihubungi, termasuk saat tunnel mati.
export const NETWORK_MESSAGE =
  "Can't connect right now. Check your internet and try again.";

// Teks saat Service gagal tanpa mengirim pesan.
export const SERVER_MESSAGE =
  "Something went wrong on our side. Try again in a bit.";

export class AppError extends Error {
  // fieldErrors berisi pesan per kolom dari balasan 422, contoh {UserEmail: "Email is required"}.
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
    // Isi errors.confirm dari balasan 409, contoh {label: "Assign anyway"}. null bila bukan pertanyaan.
    this.confirm = null;
  }

  // Ubah error apa pun jadi AppError. Error dari HttpClient sudah AppError, jadi dipakai apa adanya.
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
    // 409 dengan errors.confirm: Service bertanya dulu, boleh lanjut dengan Confirmed: true.
    if (statusCode === 409 && fieldErrors && fieldErrors.confirm) {
      return AppError.needsConfirm(message, fieldErrors.confirm);
    }
    return new AppError(message, statusCode, "SERVER_ERROR");
  }

  // Pertanyaan dari Service (jenis Konfirmasi). message = pertanyaan, confirm.label = teks tombol lanjut.
  static needsConfirm(message, confirm) {
    const error = new AppError(message, 409, "CONFIRM_REQUIRED");
    error.confirm = confirm;
    return error;
  }

  static badRequest(message, code = "BAD_REQUEST") {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = "Please log in again.", code = "UNAUTHORIZED") {
    return new AppError(message, 401, code);
  }

  static forbidden(message = "You can't do this.", code = "FORBIDDEN") {
    return new AppError(message, 403, code);
  }

  static notFound(message = "We couldn't find it.", code = "NOT_FOUND") {
    return new AppError(message, 404, code);
  }

  static internal(message = SERVER_MESSAGE, code = "INTERNAL_ERROR") {
    return new AppError(message, 500, code);
  }

  static validation(message, fieldErrors = null, code = "VALIDATION_ERROR") {
    return new AppError(message, 422, code, fieldErrors);
  }

  static network(message = NETWORK_MESSAGE, code = "NETWORK_ERROR") {
    return new AppError(message, 0, code);
  }
}
