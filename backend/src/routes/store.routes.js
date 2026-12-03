import { Router } from "express";
import { verifyJWT } from "../middleware/verify-jwt.js";
import { allowRoles } from "../middleware/allow-roles.js";
import { validate } from "../middleware/validate.js";
import { UserRoles } from "../config/constants.js";
import { rateStore, stores } from "../controllers/store.controller.js";
import { storeSearchRules, submitRatingRules } from "../validators/store.validator.js";

const router = Router();

router.use(verifyJWT, allowRoles(UserRoles.USER));

router.get("/", storeSearchRules, validate, stores);
router.put("/:storeId/rating", storeSearchValidator(), validate, rateStore);

export { router as storeRouter };
