import jwt from 'jsonwebtoken';

export interface JwtPayload {
  userId: string;
  role: string;
}

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'development_secret_change_later', {
    expiresIn: '24h',
  });
};

export const verifyToken = (token: string): JwtPayload | null => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'development_secret_change_later') as JwtPayload;
  } catch (error) {
    return null;
  }
};
