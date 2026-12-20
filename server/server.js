require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { seedIfEmpty } = require('./src/scripts/seed');

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('JWT_SECRET must be set in production');
  process.exit(1);
}

connectDB(process.env.MONGO_URI)
  .then(async () => {
    // Optional: load demo data the first time the app starts on an empty database.
    if (process.env.SEED_DEMO_DATA === 'true') await seedIfEmpty();
    app.listen(PORT, '0.0.0.0', () => console.log(`PulseOps API listening on :${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
