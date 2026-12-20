const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');
const { severityCounts, msToMinutes, changeFailureRate } = require('../utils/metrics');

exports.summary = async (req, res) => {
  const [openIncidents, severityRows, mttrRows, deploymentRows, recentDeployments] = await Promise.all([
    Incident.countDocuments({ status: { $ne: 'resolved' } }),
    Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    // MTTR = average (resolvedAt - createdAt) across resolved incidents
    Incident.aggregate([
      { $match: { status: 'resolved', resolvedAt: { $ne: null } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } }, count: { $sum: 1 } } },
    ]),
    Deployment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Deployment.find().sort({ createdAt: -1 }).limit(5).populate('service', 'name environment'),
  ]);

  res.json({
    openIncidents,
    incidentsBySeverity: severityCounts(severityRows),
    mttrMinutes: mttrRows[0] ? msToMinutes(mttrRows[0].avgMs) : null,
    resolvedIncidents: mttrRows[0] ? mttrRows[0].count : 0,
    deploymentsByStatus: Object.fromEntries(deploymentRows.map((r) => [r._id, r.count])),
    changeFailureRate: changeFailureRate(deploymentRows),
    recentDeployments,
  });
};
