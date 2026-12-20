// Fills the database with a demo user, services, deployments and incidents.
// Usage: npm run seed   (demo login: demo@pulseops.dev / demo12345)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');

const HOUR = 3600 * 1000;
const ago = (hours) => new Date(Date.now() - hours * HOUR);

// Writes the demo data. Assumes a database connection is already open.
async function seedData() {
  await Promise.all([User, Service, Deployment, Incident].map((m) => m.deleteMany({})));

  const user = await User.create({
    name: 'Demo Engineer',
    email: 'demo@pulseops.dev',
    passwordHash: await bcrypt.hash('demo12345', 10),
  });

  const services = await Service.insertMany(
    [
      ['auth-api', 'Handles login and tokens'],
      ['payments-service', 'Card and UPI payments'],
      ['web-frontend', 'Customer-facing site'],
      ['notification-worker', 'Email and SMS queue'],
    ].map(([name, description]) => ({ name, description, environment: 'production', owner: user._id }))
  );
  const [auth, payments, web, notify] = services;

  const statuses = ['success', 'success', 'success', 'failed', 'rolled_back'];
  const deployments = [];
  for (let i = 0; i < 24; i += 1) {
    const hoursAgo = 2 + i * 7;
    deployments.push({
      service: services[i % services.length]._id,
      version: `v1.${Math.floor(i / 4)}.${i % 4}`,
      status: statuses[i % statuses.length],
      notes: i % 5 === 3 ? 'Failed health check after rollout' : '',
      deployedBy: user._id,
      createdAt: ago(hoursAgo),
      updatedAt: ago(hoursAgo),
    });
  }
  await Deployment.insertMany(deployments);

  const mk = (service, title, severity, status, startedHoursAgo, durationHours, description) => {
    const createdAt = ago(startedHoursAgo);
    const timeline = [{ status: 'open', comment: 'Incident opened', by: user._id, at: createdAt }];
    let resolvedAt = null;
    if (status !== 'open') timeline.push({ status: 'investigating', comment: 'Looking into logs', by: user._id, at: new Date(createdAt.getTime() + 0.2 * HOUR) });
    if (status === 'resolved') {
      resolvedAt = new Date(createdAt.getTime() + durationHours * HOUR);
      timeline.push({ status: 'resolved', comment: 'Fix deployed and verified', by: user._id, at: resolvedAt });
    }
    return { service: service._id, title, description, severity, status, timeline, reportedBy: user._id, resolvedAt, createdAt, updatedAt: createdAt };
  };

  await Incident.insertMany([
    mk(payments, 'Payment callbacks timing out', 'SEV1', 'investigating', 3, 0, 'Gateway callbacks failing for about 8% of orders.'),
    mk(web, 'Checkout page shows blank screen on Safari', 'SEV2', 'open', 1, 0, 'Reported by support, started after the latest release.'),
    mk(notify, 'SMS delivery delayed', 'SEV3', 'open', 6, 0, 'Queue depth growing since morning.'),
    mk(auth, 'Login latency above 2s', 'SEV2', 'resolved', 50, 1.5, 'Slow database index scan.'),
    mk(payments, 'Duplicate charge on retries', 'SEV1', 'resolved', 90, 4, 'Missing idempotency key on retry path.'),
    mk(web, 'Images not loading from CDN', 'SEV3', 'resolved', 120, 0.75, 'Expired CDN certificate.'),
    mk(auth, 'Password reset emails not sent', 'SEV2', 'resolved', 150, 2.5, 'SMTP credentials rotated without update.'),
  ]);

  console.log('Seeded. Login with demo@pulseops.dev / demo12345');
}

// Seeds only when the database has no users yet (safe to call on every start).
async function seedIfEmpty() {
  if ((await User.estimatedDocumentCount()) === 0) await seedData();
}

module.exports = { seedData, seedIfEmpty };

// `npm run seed` wipes the collections and reseeds.
if (require.main === module) {
  (async () => {
    await connectDB(process.env.MONGO_URI);
    await seedData();
    await mongoose.disconnect();
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
