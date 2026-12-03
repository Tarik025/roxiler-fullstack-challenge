import { Router } from "express";
import { verifyJWT } from "../middleware/verify-jwt.js";
import { allowRoles } from "../middleware/allow-roles.js";
import { validate } from "../middleware/validate.js";
import { UserRoles } from "../config/constants.js";
import {
  adminCreateStoreValidator,
  adminCreateUserValidator,
  storeListValidator,
  userDetailsValidator,
  userListValidator,
} from "../validators/admin.validator.js";
import {
  addStore,
  addUser,
  dashboard,
  stores,
  userDetails,
  users,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(verifyJWT, allowRoles(UserRoles.ADMIN));


router.get("/dashboard", dashboard);
router.post("/users", adminCreateUserValidator(), validate, addUser);
router.get("/users", userListValidator(), validate, users);
router.get("/users/:userId", userDetailsValidator(), validate, userDetails);

router.post("/stores", adminCreateStoreValidator(), validate, addStore);
router.get("/stores", storeListValidator(), validate, stores);

export { router as adminRouter };
