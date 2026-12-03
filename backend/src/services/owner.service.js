import { prisma } from "../config/prisma.js";
import { getStoreAverages } from "./rating.service.js";

const getDashboard = async (ownerId) => {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    select: { id: true, name: true, address: true },
    orderBy: { name: "asc" },
  });

  const averages = await getStoreAverages(stores.map((store) => store.id));

  return stores.map((store) => ({
    ...store,
    rating: averages.get(store.id) ?? null,
  }));
};

const getOwnerRatings = async (ownerId, sortBy = "date", order = "desc") => {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    select: { id: true },
  });
  const storeIds = stores.map((store) => store.id);

  if (storeIds.length === 0) {
    return [];
  }

  const sortFields = {
    name: { user: { name: order } },
    email: { user: { email: order } },
    rating: { rating: order },
    date: { updatedAt: order },
  };

  return prisma.rating.findMany({
    where: { storeId: { in: storeIds } },
    select: {
      id: true,
      rating: true,
      updatedAt: true,
      user: { select: { id: true, name: true, email: true } },
      store: { select: { id: true, name: true } },
    },
    orderBy: [sortFields[sortBy] || sortFields.date, { id: order }],
  });
};

export { getDashboard, getOwnerRatings };
