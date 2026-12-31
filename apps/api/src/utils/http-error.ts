// What: App-managed error — message + HTTP status ek sathe carry kore.
// Why: service layer theke `throw new AppError("Not found", 404)` dile global
//      error handler oi status-i pathay; client ke raw DB error jaite hoy na.
// How: Error subclass, tai `instanceof AppError` diye handler e chinbo.
export class AppError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}
