import mongoose from 'mongoose';
import { env } from './env.config';

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB connected!');
  } catch {
    throw new Error(
      [
        `MongoDB is not reachable at ${env.MONGODB_URI}`,
        'Start MongoDB before running the server:',
        '  brew services start mongodb-community',
        '  # or',
        '  docker run -d --name mongo -p 27017:27017 mongo:7',
      ].join('\n'),
    );
  }
};
