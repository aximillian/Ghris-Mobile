export class AppError extends Error {
  constructor(
    message,
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    isOperational = true,
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    Error.captureStackTrace(this);
  }

  // Normalizes any caught error into an AppError. Errors already converted
  // by the HttpClient interceptor are returned as-is (preserving the server
  // message/status); other errors fall back to the provided message.
  static from(error, fallbackMessage = 'An error occurred') {
    if (error instanceof AppError) {
      return error;
    }
    return new AppError(error?.message || fallbackMessage, error?.statusCode || 500);
  }

  static badRequest(message, code = 'BAD_REQUEST') {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = 'Unauthorized', code = 'UNAUTHORIZED') {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Forbidden', code = 'FORBIDDEN') {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Not found', code = 'NOT_FOUND') {
    return new AppError(message, 404, code);
  }

  static internal(message = 'Internal server error', code = 'INTERNAL_ERROR') {
    return new AppError(message, 500, code);
  }

  static validation(message, code = 'VALIDATION_ERROR') {
    return new AppError(message, 422, code);
  }

  static network(message = 'Network error', code = 'NETWORK_ERROR') {
    return new AppError(message, 0, code);
  }
}
