import dotenv from 'dotenv';
dotenv.config();

const required = ['MONGO_URI', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing env var: ${key}`);
}

export const port = process.env.PORT || 4000;
export const mongoUri = process.env.MONGO_URI;
export const jwtSecret = process.env.JWT_SECRET;
export const accessTokenExpiresIn = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
export const refreshTokenDays = 7;
export const resetTokenMinutes = 15;
export const bcryptRounds = 12;