import { body, param, query } from "express-validator";
import { UserRoles } from "../config/constants.js";
import { userSignupValidator } from "./auth.validator.js";

const adminCreateUserValidator = () => {
    return [
        // same name, email, address and password rules as signup
        ...userSignupValidator(),

        body("role")
            .isIn(Object.values(UserRoles)).withMessage("Role must be ADMIN, OWNER or USER"),
    ]
}

const adminCreateStoreValidator = () => {
    return [
        body("name")
            .isString().withMessage("Name must be a string")
            .trim()
            .notEmpty().withMessage("Name is required")
            .isLength({ min: 20, max: 60 }).withMessage("Name must be 20 to 60 characters"),

        body("email")
            .isString().withMessage("Email must be a string")
            .trim()
            .notEmpty().withMessage("Email is required")
            .isEmail().withMessage("Enter a valid email")
            .toLowerCase(),

        body("address")
            .isString().withMessage("Address must be a string")
            .trim()
            .notEmpty().withMessage("Address is required")
            .isLength({ max: 400 }).withMessage("Address must be 400 characters or fewer"),

        body("ownerId")
            .isInt({ min: 1 }).withMessage("Select a store owner")
            .toInt(),
    ]
}

const userListValidator = () => {
    return [
        query("name").optional().isString().withMessage("Name filter is invalid"),
        query("email").optional().isString().withMessage("Email filter is invalid"),
        query("address").optional().isString().withMessage("Address filter is invalid"),
        query("role").optional().isIn(Object.values(UserRoles)).withMessage("Invalid role"),
        query("sortBy").optional().isIn(["name", "email", "address", "role"]).withMessage("Invalid sort field"),
        query("order").optional().isIn(["asc", "desc"]).withMessage("Order must be asc or desc"),
    ]
}

const storeListValidator = () => {
    return [
        query("name").optional().isString().withMessage("Name filter is invalid"),
        query("email").optional().isString().withMessage("Email filter is invalid"),
        query("address").optional().isString().withMessage("Address filter is invalid"),
        query("sortBy").optional().isIn(["name", "email", "address", "rating"]).withMessage("Invalid sort field"),
        query("order").optional().isIn(["asc", "desc"]).withMessage("Order must be asc or desc"),
    ]
}

const userDetailsValidator = () => {
    return [
        param("userId").isInt({ min: 1 }).withMessage("Invalid user id").toInt(),
    ]
}

export {
    adminCreateUserValidator,
    adminCreateStoreValidator,
    userListValidator,
    storeListValidator,
    userDetailsValidator,
}