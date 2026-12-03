import bcrypt from "bcrypt";
import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import {
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  UserRoles,
} from "../config/constants.js";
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

const makeRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY,
    jwtid: randomUUID(),
  });
};

const hashRefreshToken = (refreshToken) => {
  return createHash("sha256").update(refreshToken).digest("hex");
};

const createSessionTokens = async (userId) => {
  const accessToken = makeAccessToken(userId);
  const refreshToken = makeRefreshToken(userId);

  await prisma.user.update({
    where: { id: userId },
    data: { refreshTokenHash: hashRefreshToken(refreshToken) },
  });

  return { accessToken, refreshToken };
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
  const user = await prisma.user.findUnique({
    where: { email },
    select: { ...safeUserFields, passwordHash: true },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const tokens = await createSessionTokens(user.id);

  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, ...tokens };
};

const refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let decoded;

  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (!decoded || !Number.isInteger(decoded.id)) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: { ...safeUserFields, refreshTokenHash: true },
  });

  if (!user || user.refreshTokenHash !== hashRefreshToken(refreshToken)) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const tokens = await createSessionTokens(user.id);

  const { refreshTokenHash, ...safeUser } = user;
  return { user: safeUser, ...tokens };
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

  const refreshTokenHash = hashRefreshToken(refreshToken);

  await prisma.user.updateMany({
    where: { refreshTokenHash },
    data: { refreshTokenHash: null },
  });
};

export {
  changePassword,
  clearRefreshTokenHash,
  createUser,
  loginUser,
  refreshSession,
};
