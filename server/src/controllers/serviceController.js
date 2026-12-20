const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const AppError = require('../utils/AppError');

exports.list = async (req, res) => {
  const services = await Service.find().sort({ name: 1 }).populate('owner', 'name');
  res.json({ data: services });
};

exports.create = async (req, res) => {
  const service = await Service.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ data: service });
};

exports.update = async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!service) throw new AppError('Service not found', 404);
  res.json({ data: service });
};

exports.remove = async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new AppError('Service not found', 404);

  // Refuse to orphan history: deployments and incidents point at this service.
  const [deployments, incidents] = await Promise.all([
    Deployment.countDocuments({ service: service._id }),
    Incident.countDocuments({ service: service._id }),
  ]);
  if (deployments || incidents) {
    throw new AppError('Cannot delete a service that has deployments or incidents', 409);
  }
  await service.deleteOne();
  res.status(204).end();
};
