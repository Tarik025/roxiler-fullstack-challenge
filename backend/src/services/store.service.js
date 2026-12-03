import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { sortStores } from "../utils/sort-stores.js";
import { getStoreAverages } from "./rating.service.js";

const storeSortFields = ["name", "address", "rating"];

const listStoresForUser = async ({ search, sortBy = "name", order = "asc" }, userId) => {
  if (!storeSortFields.includes(sortBy) || !["asc", "desc"].includes(order)) {
    throw new ApiError(400, "Invalid store list sort option");
  }

  const stores = await prisma.store.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search.trim() } },
            { address: { contains: search.trim() } },
          ],
        }
      : {},
    select: { id: true, name: true, address: true },
  });

  const storeIds = stores.map((store) => store.id);
  const averages = await getStoreAverages(storeIds);
  let userRatings = [];

  if (storeIds.length > 0) {
    userRatings = await prisma.rating.findMany({
      where: { userId, storeId: { in: storeIds } },
      select: { storeId: true, rating: true },
    });
  }
  const ratingByStore = new Map(
    userRatings.map((rating) => [rating.storeId, rating.rating])
  );

  const rows = stores.map((store) => ({
    ...store,
    rating: averages.get(store.id) ?? null,
    userRating: ratingByStore.has(store.id) ? ratingByStore.get(store.id) : null,
  }));

  return sortStores(rows, sortBy, order);
};

const saveRating = async ({ userId, storeId, rating }) => {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true },
  });

  if (!store) {
    throw new ApiError(404, "Store not found");
  }

  return prisma.rating.upsert({
    where: { userId_storeId: { userId, storeId } },
    update: { rating },
    create: { userId, storeId, rating },
    select: { id: true, storeId: true, rating: true, updatedAt: true },
  });
};

export { listStoresForUser, saveRating };
