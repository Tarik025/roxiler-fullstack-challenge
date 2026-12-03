import { prisma } from "../config/prisma.js";

const getStoreAverages = async (storeIds) => {
  if (storeIds.length === 0) {
    return new Map();
  }

  const groups = await prisma.rating.groupBy({
    by: ["storeId"],
    where: { storeId: { in: storeIds } },
    _avg: { rating: true },
  });

  return new Map(
    groups.map((group) => [group.storeId, Number(Number(group._avg.rating).toFixed(1))])
  );
};

const getOwnerAverage = async (ownerId) => {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    select: { id: true },
  });

  if (stores.length === 0) {
    return null;
  }

  const average = await prisma.rating.aggregate({
    where: { storeId: { in: stores.map((store) => store.id) } },
    _avg: { rating: true },
  });

  return average._avg.rating === null
    ? null
    : Number(Number(average._avg.rating).toFixed(1));
};

export { getOwnerAverage, getStoreAverages };
