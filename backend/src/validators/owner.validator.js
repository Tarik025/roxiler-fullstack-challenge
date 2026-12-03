import { query } from "express-validator";

const ownerRatingsValidator = () => {
    return [
        query("sortBy").optional().isIn(["name", "email", "rating", "date"]).withMessage("Invalid sort field"),
        query("order").optional().isIn(["asc", "desc"]).withMessage("Order must be asc or desc"),
    ]
}

export { ownerRatingsValidator }
