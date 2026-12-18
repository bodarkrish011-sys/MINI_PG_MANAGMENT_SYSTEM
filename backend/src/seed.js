import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { seedIfEmpty } from './utils/seedData.js';

dotenv.config();

const runSeed = async () => {
  try {
    await connectDB();
    await seedIfEmpty({ force: true });
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
