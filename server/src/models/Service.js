const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    environment: { type: String, enum: ['production', 'staging', 'development'], default: 'production' },
    description: { type: String, trim: true, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// The same service name can exist once per environment.
serviceSchema.index({ name: 1, environment: 1 }, { unique: true });

module.exports = mongoose.model('Service', serviceSchema);
