import bcrypt from "bcrypt";
import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { ACCESS_TOKEN_EXPIRY, UserRoles } from "../config/constants.js";
import { ApiError } from "../utils/api-error.js";

const safeUserFields = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
};

const makeAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
};

const createUser = async ({ name, email, address, password }) => {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        address,
        passwordHash,
        role: UserRoles.USER,
      },
      select: safeUserFields,
    });

    return user;
  } catch (err) {
    if (err.code === "P2002") {
      throw new ApiError(409, "Email is already registered", [
        { field: "email", message: "Email is already registered" },
      ]);
    }

    throw err;
  }
};

const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    },
    accessToken: makeAccessToken(user.id),
  };
};

const changePassword = async ({ userId, currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  const currentPasswordMatches = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!currentPasswordMatches) {
    throw new ApiError(400, "Current password is incorrect", [
      { field: "currentPassword", message: "Current password is incorrect" },
    ]);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      refreshTokenHash: null,
    },
    select: safeUserFields,
  });

  return updatedUser;
};

const clearRefreshTokenHash = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  const refreshTokenHash = createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await prisma.user.updateMany({
    where: { refreshTokenHash },
    data: { refreshTokenHash: null },
  });
};

export { changePassword, clearRefreshTokenHash, createUser, loginUser };
