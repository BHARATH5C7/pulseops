// Error with an HTTP status code. The error handler turns it into a JSON response.
class AppError extends Error {
  constructor(message, status = 500, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
module.exports = AppError;
