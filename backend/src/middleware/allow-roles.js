import { ApiError } from "../utils/api-error.js";

const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to do that");
    }

    next();
  };
};

export { allowRoles };
