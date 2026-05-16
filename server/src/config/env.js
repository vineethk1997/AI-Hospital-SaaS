import dotenv from 'dotenv';

dotenv.config();

const parseAllowedOrigins = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins: parseAllowedOrigins(),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  openaiApiKey: process.env.OPENAI_API_KEY
};

export const validateRequiredEnv = () => {
  const missing = [];

  if (!env.mongoUri) {
    missing.push('MONGODB_URI');
  }

  if (!env.jwtSecret) {
    missing.push('JWT_SECRET');
  }

  if (missing.length) {
    const message = `Missing required environment variables: ${missing.join(', ')}`;

    if (env.nodeEnv === 'production') {
      throw new Error(message);
    }

    console.warn(message);
  }
};
