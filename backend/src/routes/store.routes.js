import { Router } from "express";
import { verifyJWT } from "../middleware/verify-jwt.js";
import { allowRoles } from "../middleware/allow-roles.js";
import { validate } from "../middleware/validate.js";
import { UserRoles } from "../config/constants.js";
import { rateStore, stores } from "../controllers/store.controller.js";
import { storeSearchValidator, submitRatingValidator } from "../validators/store.validator.js";

const router = Router();

router.use(verifyJWT, allowRoles(UserRoles.USER));

router.get("/", storeSearchValidator(), validate, stores);
router.put("/:storeId/rating", submitRatingValidator(), validate, rateStore);

export { router as storeRouter };
