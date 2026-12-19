const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid id');
const environment = z.enum(['production', 'staging', 'development']);

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  environment: environment.default('production'),
  description: z.string().trim().max(300).optional().default(''),
});

const deploymentSchema = z.object({
  service: objectId,
  version: z.string().trim().min(1, 'Version is required').max(40),
  status: z.enum(['success', 'failed', 'rolled_back']),
  notes: z.string().trim().max(500).optional().default(''),
});

const incidentSchema = z.object({
  service: objectId,
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().max(1000).optional().default(''),
  severity: z.enum(['SEV1', 'SEV2', 'SEV3']),
});

const statusChangeSchema = z.object({
  status: z.enum(['open', 'investigating', 'resolved']),
  comment: z.string().trim().max(500).optional().default(''),
});

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

const deploymentQuerySchema = z.object({
  ...pagination,
  service: objectId.optional(),
  status: z.enum(['success', 'failed', 'rolled_back']).optional(),
});

const incidentQuerySchema = z.object({
  ...pagination,
  service: objectId.optional(),
  status: z.enum(['open', 'investigating', 'resolved']).optional(),
  severity: z.enum(['SEV1', 'SEV2', 'SEV3']).optional(),
  q: z.string().trim().max(60).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  serviceSchema,
  deploymentSchema,
  incidentSchema,
  statusChangeSchema,
  deploymentQuerySchema,
  incidentQuerySchema,
};
