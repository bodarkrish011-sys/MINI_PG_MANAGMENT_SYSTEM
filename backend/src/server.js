import dotenv from 'dotenv';
import connectDB from './config/db.js';
import app from './app.js';
import { seedIfEmpty } from './utils/seedData.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    const { seeded } = await seedIfEmpty();
    if (seeded) {
      console.log('Seeded initial Admin, User, and PG Room records');
    }

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
