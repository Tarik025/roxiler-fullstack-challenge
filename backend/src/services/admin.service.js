import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { UserRoles } from "../config/constants.js";
import { ApiError } from "../utils/api-error.js";
import { sortStores } from "../utils/sort-stores.js";
import { getOwnerAverage, getStoreAverages } from "./rating.service.js";

const userSortFields = ["name", "email", "address", "role"];
const storeSortFields = ["name", "email", "address", "rating"];

const createUser = async ({ name, email, address, password, role }) => {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    return await prisma.user.create({
      data: { name, email, address, passwordHash, role },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
      },
    });
  } catch (err) {
    if (err.code === "P2002") {
      throw new ApiError(409, "Email is already registered", [
        { field: "email", message: "Email is already registered" },
      ]);
    }

    throw err;
  }
};

const listUsers = async (filters) => {
  const {
    name,
    email,
    address,
    role,
    sortBy = "name",
    order = "asc",
  } = filters;

  if (!userSortFields.includes(sortBy) || !["asc", "desc"].includes(order)) {
    throw new ApiError(400, "Invalid user list sort option");
  }

  const where = {};

  if (name) where.name = { contains: name.trim() };
  if (email) where.email = { contains: email.trim().toLowerCase() };
  if (address) where.address = { contains: address.trim() };
  if (role) where.role = role;

  return prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
    },
    orderBy: { [sortBy]: order },
  });
};

const getUserDetails = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === UserRoles.OWNER) {
    return { ...user, rating: await getOwnerAverage(user.id) };
  }

  return user;
};

const createStore = async ({ name, email, address, ownerId }) => {
  const owner = await prisma.user.findUnique({
    where: { id: ownerId },
    select: { id: true, role: true },
  });

  if (!owner || owner.role !== UserRoles.OWNER) {
    throw new ApiError(400, "Store owner must be an OWNER account", [
      { field: "ownerId", message: "Select a valid store owner" },
    ]);
  }

  try {
    return await prisma.store.create({
      data: { name, email, address, ownerId },
      select: { id: true, name: true, email: true, address: true, ownerId: true },
    });
  } catch (err) {
    if (err.code === "P2002") {
      throw new ApiError(409, "Store email is already registered", [
        { field: "email", message: "Store email is already registered" },
      ]);
    }

    throw err;
  }
};

const listStores = async (filters) => {
  const {
    name,
    email,
    address,
    sortBy = "name",
    order = "asc",
  } = filters;

  if (!storeSortFields.includes(sortBy) || !["asc", "desc"].includes(order)) {
    throw new ApiError(400, "Invalid store list sort option");
  }

  const where = {};

  if (name) where.name = { contains: name.trim() };
  if (email) where.email = { contains: email.trim().toLowerCase() };
  if (address) where.address = { contains: address.trim() };

  const stores = await prisma.store.findMany({
    where,
    select: { id: true, name: true, email: true, address: true },
  });

  const averages = await getStoreAverages(stores.map((store) => store.id));
  const rows = stores.map((store) => ({
    ...store,
    rating: averages.get(store.id) ?? null,
  }));

  return sortStores(rows, sortBy, order);
};

const getDashboard = async () => {
  const [users, stores, ratings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  return { users, stores, ratings };
};

export {
  createStore,
  createUser,
  getDashboard,
  getUserDetails,
  listStores,
  listUsers,
};
