const Incident = require('../models/Incident');
const Service = require('../models/Service');
const AppError = require('../utils/AppError');
const { canTransition } = require('../utils/incidentWorkflow');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.list = async (req, res) => {
  const { page, limit, service, status, severity, q } = req.validatedQuery;
  const filter = {};
  if (service) filter.service = service;
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' }; // escaped: user input is never a raw regex

  const [data, total] = await Promise.all([
    Incident.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('service', 'name environment'),
    Incident.countDocuments(filter),
  ]);
  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
};

exports.getOne = async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate('service', 'name environment')
    .populate('reportedBy', 'name')
    .populate('timeline.by', 'name');
  if (!incident) throw new AppError('Incident not found', 404);
  res.json({ data: incident });
};

exports.create = async (req, res) => {
  if (!(await Service.exists({ _id: req.body.service }))) throw new AppError('Service not found', 404);
  const incident = await Incident.create({
    ...req.body,
    reportedBy: req.user._id,
    timeline: [{ status: 'open', comment: 'Incident opened', by: req.user._id }],
  });
  res.status(201).json({ data: incident });
};

exports.changeStatus = async (req, res) => {
  const { status, comment } = req.body;
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);

  if (!canTransition(incident.status, status)) {
    throw new AppError(`Cannot move an incident from "${incident.status}" to "${status}"`, 409);
  }

  incident.status = status;
  incident.resolvedAt = status === 'resolved' ? new Date() : null; // cleared if reopened
  incident.timeline.push({ status, comment: comment || `Status changed to ${status}`, by: req.user._id });
  await incident.save();
  res.json({ data: incident });
};
