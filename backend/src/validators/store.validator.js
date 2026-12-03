import { body, param, query } from "express-validator";

const storeSearchValidator = () => {
    return [
        query("search").optional().isString().withMessage("Search is invalid"),
        query("sortBy").optional().isIn(["name", "address", "rating"]).withMessage("Invalid sort field"),
        query("order").optional().isIn(["asc", "desc"]).withMessage("Order must be asc or desc"),
    ]
}

const submitRatingValidator = () => {
    return [
        param("storeId").isInt({ min: 1 }).withMessage("Invalid store id").toInt(),
        body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be from 1 to 5").toInt(),
    ]
}

export { storeSearchValidator, submitRatingValidator }