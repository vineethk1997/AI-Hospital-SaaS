import app from './app.js';
import { connectDB } from './config/db.js';
import { env, validateRequiredEnv } from './config/env.js';

const startServer = async () => {
  validateRequiredEnv();
  await connectDB();

  app.listen(env.port, () => {
    console.log(`API listening on port ${env.port}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
