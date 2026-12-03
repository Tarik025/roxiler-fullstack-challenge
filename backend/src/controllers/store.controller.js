import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { listStoresForUser, saveRating } from "../services/store.service.js";

const stores = asyncHandler(async (req, res) => {
  const data = await listStoresForUser(req.query, req.user.id);
  return res.status(200).json(new ApiResponse(200, data, "Stores loaded"));
});

const rateStore = asyncHandler(async (req, res) => {
  const rating = await saveRating({
    userId: req.user.id,
    storeId: Number(req.params.storeId),
    rating: Number(req.body.rating),
  });

  return res.status(200).json(new ApiResponse(200, rating, "Rating saved"));
});

export { rateStore, stores };
