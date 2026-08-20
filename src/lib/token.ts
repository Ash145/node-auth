import jwt from "jsonwebtoken"

export const createAccessToken = (userId: string, role: "user" | "admin", tokenVersion: number) => {
  const payload = { sub: userId, role, tokenVersion };

  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_TOKEN_SECRET!, { expiresIn: "30m" });
  return accessToken;
}

export const createRefreshToken = (userId: string, tokenVersion: number) => {
  const payload = { sub: userId, tokenVersion };

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_TOKEN_SECRET!, {
    expiresIn: "7d"
  });
}