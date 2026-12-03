export const UserRoles = {
  ADMIN: "ADMIN",
  OWNER: "OWNER",
  USER: "USER",
};

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

export const accessTokenCookieName = "accessToken";
export const refreshTokenCookieName = "refreshToken";
export const ACCESS_TOKEN_EXPIRY = "15m";
export const REFRESH_TOKEN_EXPIRY = "3d";
export const accessTokenMaxAge = 15 * 60 * 1000;
export const refreshTokenMaxAge = 3 * 24 * 60 * 60 * 1000;
