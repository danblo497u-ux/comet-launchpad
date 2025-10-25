export interface CometMarket {
  address: string;
  chainId: number;
  symbol: string;
  baseToken: string;
  baseTokenSymbol: string;
  baseTokenDecimals: number;
  priceFeed: string;
  governor: string;
  pauseGuardian: string;
  supplyKink: string;
  supplyPerYearInterestRateSlopeLow: string;
  supplyPerYearInterestRateSlopeHigh: string;
  supplyPerYearInterestRateBase: string;
  borrowKink: string;
  borrowPerYearInterestRateSlopeLow: string;
  borrowPerYearInterestRateSlopeHigh: string;
  borrowPerYearInterestRateBase: string;
  storeFrontPriceFactor: string;
  trackingIndexScale: string;
  baseTrackingBorrowSpeed: string;
  baseTrackingSupplySpeed: string;
  baseMinForRewards: string;
  baseBorrowMin: string;
  targetReserves: string;
  assets: CometAsset[];
}

export interface CometAsset {
  address: string;
  symbol: string;
  decimals: number;
  priceFeed: string;
  borrowCollateralFactor: string;
  liquidateCollateralFactor: string;
  liquidationFactor: string;
  supplyCap: string;
  borrowCap: string;
}

export interface IntegrationManifest {
  schema: string;
  name: string;
  version: string;
  targets: IntegrationTarget[];
  artifacts: {
    adapters: string[];
    scripts: string[];
  };
  policies: {
    allowFlashMint: boolean;
    maxLtvDeltaBps: number;
    priceOracleDependency: string;
  };
  verifier: {
    ruleset: string;
  };
}

export interface IntegrationTarget {
  chainId: number;
  market: string;
  assets: string[];
}

export interface VerificationReport {
  schema: string;
  commit: string;
  ruleset: string;
  targets: IntegrationTarget[];
  results: VerificationResult[];
  gas: GasSnapshot[];
  artifactsHash: string;
  signedBy: string;
  timestamp: number;
}

export interface VerificationResult {
  rule: string;
  status: 'pass' | 'fail' | 'warn';
  details?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

export interface GasSnapshot {
  action: string;
  avg: number;
  max: number;
  min: number;
}

export interface ForkInfo {
  cometCanonical: string;
  forkedComet: string;
  chainId: number;
  salt: string;
  commitHash: string;
  createdAt: number;
}

export interface FaucetRequest {
  chainId: number;
  token: string;
  to: string;
  amount: string;
}

export interface ReleaseRequest {
  manifest: string;
  targets: IntegrationTarget[];
  options: {
    tenderlySim: boolean;
    explorerVerify: boolean;
    ozDefender: boolean;
  };
}

export interface TelemetryData {
  anonId: string;
  cliVersion: string;
  os: string;
  chainIds: number[];
  rulesetVersion: string;
  timestamps: number[];
}

export interface AttributionEvent {
  tagId: string;
  integrationId: string;
  action: string;
  market: string;
  value: string;
  timestamp: number;
}

export interface ChainConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  cometMarkets: CometMarket[];
}

export interface ScenarioResult {
  name: string;
  status: 'pass' | 'fail' | 'skip';
  gasUsed: number;
  error?: string;
  duration: number;
}

export interface SandboxConfig {
  chainId: number;
  market: string;
  forkBlockNumber?: number;
  seedAccounts: string[];
  initialBalances: Record<string, string>;
}
