export type ApiResponse<T> =
  | { status: 'success'; data: T }
  | { status: 'error'; errorMessage: string }
  | { status: 'loading' };