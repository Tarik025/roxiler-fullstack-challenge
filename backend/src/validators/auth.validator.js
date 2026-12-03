import { body } from "express-validator";

const passwordRules = (field) => {
  return [
    body(field)
      .isString()
      .withMessage("Password must be a string")
      .isLength({ min: 8, max: 16 })
      .withMessage("Password must be 8 to 16 characters")
      .matches(/[A-Z]/)
      .withMessage("Password must include an uppercase letter")
      .matches(/[^A-Za-z0-9]/)
      .withMessage("Password must include a special character"),
  ];
};

const userSignupValidator = () => {
  return [
    body("name")
      .isString()
      .withMessage("Name must be a string")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 20, max: 60 })
      .withMessage("Name must be 20 to 60 characters"),

    body("email")
      .isString()
      .withMessage("Email must be a string")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Enter a valid email")
      .toLowerCase(),

    body("address")
      .isString()
      .withMessage("Address must be a string")
      .trim()
      .notEmpty()
      .withMessage("Address is required")
      .isLength({ max: 400 })
      .withMessage("Address must be 400 characters or fewer"),

    ...passwordRules("password"),
  ];
};

const userLoginValidator = () => {
  return [
    body("email")
      .isString()
      .withMessage("Email must be a string")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Enter a valid email")
      .toLowerCase(),

    body("password")
      .isString()
      .withMessage("Password must be a string")
      .notEmpty()
      .withMessage("Password is required"),
  ];
};

const userChangePasswordValidator = () => {
  return [
    body("currentPassword")
      .isString()
      .withMessage("Current password must be a string")
      .notEmpty()
      .withMessage("Current password is required"),

    ...passwordRules("newPassword"),

    body("newPassword")
      .custom((value, { req }) => value !== req.body.currentPassword)
      .withMessage("New password must be different from current password"),
  ];
};

export { userSignupValidator, userLoginValidator, userChangePasswordValidator };
