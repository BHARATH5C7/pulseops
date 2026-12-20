const mongoose = require('mongoose');

// One entry per status change, so an incident carries its own history.
const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['open', 'investigating', 'resolved'], required: true },
    comment: { type: String, trim: true, default: '' },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    severity: { type: String, enum: ['SEV1', 'SEV2', 'SEV3'], required: true },
    status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open', index: true },
    timeline: { type: [timelineSchema], default: [] },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', incidentSchema);
