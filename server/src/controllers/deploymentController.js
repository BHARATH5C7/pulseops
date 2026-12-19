const Deployment = require('../models/Deployment');
const Service = require('../models/Service');
const AppError = require('../utils/AppError');

exports.list = async (req, res) => {
  const { page, limit, service, status } = req.validatedQuery;
  const filter = {};
  if (service) filter.service = service;
  if (status) filter.status = status;

  const [data, total] = await Promise.all([
    Deployment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('service', 'name environment')
      .populate('deployedBy', 'name'),
    Deployment.countDocuments(filter),
  ]);
  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
};

exports.create = async (req, res) => {
  if (!(await Service.exists({ _id: req.body.service }))) throw new AppError('Service not found', 404);
  const deployment = await Deployment.create({ ...req.body, deployedBy: req.user._id });
  res.status(201).json({ data: deployment });
};
