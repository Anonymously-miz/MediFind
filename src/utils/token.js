import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { jwtSecret, accessTokenExpiresIn } from '../config/index.js';

export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, jwtSecret, {
    expiresIn: accessTokenExpiresIn,
  });
}

export function createRandomToken() {
  return crypto.randomBytes(40).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}