import { Router } from "express";
import { verifyJWT } from "../middleware/verify-jwt.js";
import { allowRoles } from "../middleware/allow-roles.js";
import { UserRoles } from "../config/constants.js";
import { dashboard, ratings } from "../controllers/owner.controller.js";
import { validate } from "../middleware/validate.js";
import { ownerRatingsValidator } from "../validators/owner.validator.js";

const router = Router();

router.use(verifyJWT, allowRoles(UserRoles.OWNER));

router.get("/dashboard", dashboard);
router.get("/ratings", ownerRatingsValidator(), validate, ratings);

export { router as ownerRouter };
