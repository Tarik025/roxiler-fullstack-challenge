import {
  accessTokenCookieName,
  accessTokenMaxAge,
  cookieOptions,
  refreshTokenCookieName,
} from "../config/constants.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
  changePassword,
  clearRefreshTokenHash,
  createUser,
  loginUser,
} from "../services/auth.service.js";

const signup = asyncHandler(async (req, res) => {
  const user = await createUser(req.body);
  return res.status(201).json(new ApiResponse(201, user, "Account created"));
});

const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);

  res.cookie(accessTokenCookieName, result.accessToken, {
    ...cookieOptions,
    maxAge: accessTokenMaxAge,
  });

  return res.status(200).json(new ApiResponse(200, result.user, "Logged in"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "Current user"));
});

const updatePassword = asyncHandler(async (req, res) => {
  const user = await changePassword({
    userId: req.user.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });

  res.clearCookie(accessTokenCookieName, cookieOptions);
  res.clearCookie(refreshTokenCookieName, cookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Password changed. Please log in again"));
});

const logout = asyncHandler(async (req, res) => {
  await clearRefreshTokenHash(req.cookies?.[refreshTokenCookieName]);

  res.clearCookie(accessTokenCookieName, cookieOptions);
  res.clearCookie(refreshTokenCookieName, cookieOptions);

  return res.status(200).json(new ApiResponse(200, null, "Logged out"));
});

export { getCurrentUser, login, logout, signup, updatePassword };
