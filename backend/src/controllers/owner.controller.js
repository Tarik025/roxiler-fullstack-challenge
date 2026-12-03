import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { getDashboard, getOwnerRatings } from "../services/owner.service.js";

const dashboard = asyncHandler(async (req, res) => {
  const data = await getDashboard(req.user.id);
  return res.status(200).json(new ApiResponse(200, data, "Owner stores loaded"));
});

const ratings = asyncHandler(async (req, res) => {
  const { sortBy = "date", order = "desc" } = req.query;
  const data = await getOwnerRatings(req.user.id, sortBy, order);
  return res.status(200).json(new ApiResponse(200, data, "Ratings loaded"));
});

export { dashboard, ratings };
