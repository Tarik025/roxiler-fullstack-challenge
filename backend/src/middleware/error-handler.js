import { ApiError } from "../utils/api-error.js";

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, "Route not found"));
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let errors = Array.isArray(err.errors) ? err.errors : [];

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  }

  if (statusCode >= 500) {
    console.log(err);
    statusCode = 500;
    message = "Something went wrong";
    errors = [];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export { errorHandler, notFoundHandler };
