import { z } from 'zod'

// Project schemas
export const ProjectSchema = z.object({
  id: z.string().cuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  repoUrl: z.string().url().optional(),
  owner: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
})

export const CreateProjectSchema = ProjectSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
})

// Release schemas
export const ReleaseStatusSchema = z.enum(['pending', 'building', 'verifying', 'simulating', 'deploying', 'completed', 'failed', 'cancelled'])

export const ReleaseSchema = z.object({
  id: z.string().cuid(),
  projectId: z.string().cuid(),
  chainId: z.number().int().positive(),
  market: z.string(),
  commit: z.string(),
  status: ReleaseStatusSchema,
  reportUrl: z.string().url().optional(),
  explorerUrl: z.string().url().optional(),
  adapterAddress: z.string().optional(),
  attributionAddress: z.string().optional(),
  createdAt: z.date(),
  completedAt: z.date().optional()
})

export const CreateReleaseSchema = ReleaseSchema.omit({
  id: true,
  createdAt: true,
  completedAt: true
})

// Run schemas
export const RunTypeSchema = z.enum(['sandbox', 'test', 'verify', 'simulate', 'deploy'])

export const RunStatusSchema = z.enum(['pending', 'running', 'completed', 'failed', 'cancelled'])

export const RunSchema = z.object({
  id: z.string().cuid(),
  projectId: z.string().cuid(),
  type: RunTypeSchema,
  status: RunStatusSchema,
  logsUrl: z.string().url().optional(),
  startedAt: z.date(),
  finishedAt: z.date().optional(),
  error: z.string().optional()
})

// Verification schemas
export const VerificationResultSchema = z.object({
  rule: z.string(),
  status: z.enum(['pass', 'warn', 'fail']),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  details: z.string().optional(),
  pattern: z.string().optional(),
  fixSnippet: z.string().optional()
})

export const VerificationReportSchema = z.object({
  schema: z.string(),
  commit: z.string(),
  ruleset: z.string(),
  targets: z.array(z.object({
    chainId: z.number(),
    market: z.string(),
    assets: z.array(z.string())
  })),
  results: z.array(VerificationResultSchema),
  gas: z.array(z.object({
    action: z.string(),
    avg: z.number(),
    max: z.number(),
    min: z.number()
  })),
  artifactsHash: z.string(),
  signedBy: z.string(),
  timestamp: z.number()
})

// Fork schemas
export const ForkRequestSchema = z.object({
  chainId: z.number().int().positive(),
  market: z.string(),
  blockNumber: z.number().int().positive().optional(),
  txHash: z.string().optional()
})

export const ForkResponseSchema = z.object({
  forkId: z.string(),
  rpcUrl: z.string().url(),
  wsUrl: z.string().url().optional(),
  blockNumber: z.number().int().positive(),
  market: z.string(),
  createdAt: z.date()
})

// Faucet schemas
export const FaucetRequestSchema = z.object({
  chainId: z.number().int().positive(),
  token: z.string(),
  to: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  amount: z.string().regex(/^\d+(\.\d+)?$/)
})

export const FaucetResponseSchema = z.object({
  success: z.boolean(),
  txHash: z.string().optional(),
  error: z.string().optional()
})

// Simulation schemas
export const SimulationRequestSchema = z.object({
  chainId: z.number().int().positive(),
  market: z.string(),
  calldata: z.string(),
  value: z.string().optional(),
  from: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional()
})

export const SimulationResponseSchema = z.object({
  simulationId: z.string(),
  status: z.enum(['success', 'failed']),
  gasUsed: z.number().optional(),
  logs: z.array(z.string()).optional(),
  stateDiffs: z.array(z.object({
    address: z.string(),
    key: z.string(),
    before: z.string(),
    after: z.string()
  })).optional(),
  error: z.string().optional(),
  tenderlyUrl: z.string().url().optional()
})

// Deployment schemas
export const DeploymentRequestSchema = z.object({
  chainId: z.number().int().positive(),
  market: z.string(),
  adapterCode: z.string(),
  constructorArgs: z.array(z.string()).optional(),
  options: z.object({
    tenderlySim: z.boolean().default(false),
    explorerVerify: z.boolean().default(false),
    ozDefender: z.boolean().default(false)
  }).optional()
})

export const DeploymentResponseSchema = z.object({
  deploymentId: z.string(),
  status: z.enum(['pending', 'building', 'verifying', 'simulating', 'deploying', 'completed', 'failed']),
  adapterAddress: z.string().optional(),
  attributionAddress: z.string().optional(),
  explorerUrl: z.string().url().optional(),
  error: z.string().optional()
})

// Recipe schemas
export const RecipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(['liquidation', 'leverage', 'migration', 'arbitrage', 'monitoring']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimatedTime: z.string(),
  tags: z.array(z.string()),
  code: z.string(),
  explanation: z.string(),
  prerequisites: z.array(z.string()),
  author: z.string(),
  verified: z.boolean(),
  downloads: z.number().int().min(0),
  rating: z.number().min(0).max(5)
})

// WebSocket schemas
export const WebSocketMessageSchema = z.object({
  type: z.enum(['log', 'progress', 'error', 'complete']),
  data: z.any(),
  timestamp: z.number()
})

// Export types
export type Project = z.infer<typeof ProjectSchema>
export type CreateProject = z.infer<typeof CreateProjectSchema>
export type Release = z.infer<typeof ReleaseSchema>
export type CreateRelease = z.infer<typeof CreateReleaseSchema>
export type Run = z.infer<typeof RunSchema>
export type VerificationResult = z.infer<typeof VerificationResultSchema>
export type VerificationReport = z.infer<typeof VerificationReportSchema>
export type ForkRequest = z.infer<typeof ForkRequestSchema>
export type ForkResponse = z.infer<typeof ForkResponseSchema>
export type FaucetRequest = z.infer<typeof FaucetRequestSchema>
export type FaucetResponse = z.infer<typeof FaucetResponseSchema>
export type SimulationRequest = z.infer<typeof SimulationRequestSchema>
export type SimulationResponse = z.infer<typeof SimulationResponseSchema>
export type DeploymentRequest = z.infer<typeof DeploymentRequestSchema>
export type DeploymentResponse = z.infer<typeof DeploymentResponseSchema>
export type Recipe = z.infer<typeof RecipeSchema>
export type WebSocketMessage = z.infer<typeof WebSocketMessageSchema>
