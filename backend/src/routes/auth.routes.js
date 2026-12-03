import { Router } from "express";
import { verifyJWT } from "../middleware/verify-jwt.js";
import { validate } from "../middleware/validate.js";
import {
  userChangePasswordValidator,
  userLoginValidator,
  userSignupValidator,
} from "../validators/auth.validator.js";
import {
  getCurrentUser,
  login,
  logout,
  refresh,
  signup,
  updatePassword,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", userSignupValidator(), validate, signup);
router.post("/login", userLoginValidator(), validate, login);
router.post("/refresh", refresh);
router.get("/me", verifyJWT, getCurrentUser);
router.patch("/change-password", verifyJWT, userChangePasswordValidator(), validate, updatePassword);
router.post("/logout", logout);

export { router as authRouter };
