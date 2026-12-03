import { validationResult } from "express-validator";
import { ApiError } from "../utils/api-error.js";

const validate = (req, res, next) => {
  const errors = validationResult(req).array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));

  if (errors.length > 0) {
    return next(new ApiError(400, "Please check the submitted fields", errors));
  }

  next();
};

export { validate };
