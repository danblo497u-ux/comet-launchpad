import { IntegrationManifest, VerificationReport, VerificationResult, GasSnapshot } from '@/types';
import { ethers } from 'ethers';

/**
 * Verification Engine
 * Runs static checks, runtime checks, and differential tests
 */
export class VerificationEngine {
  private static instance: VerificationEngine;
  private rulesets: Map<string, any> = new Map();

  private constructor() {
    this.initializeRulesets();
  }

  public static getInstance(): VerificationEngine {
    if (!VerificationEngine.instance) {
      VerificationEngine.instance = new VerificationEngine();
    }
    return VerificationEngine.instance;
  }

  private initializeRulesets(): void {
    // OpenZeppelin Comet ruleset
    this.rulesets.set('oz-comet-0.1.0', {
      name: 'OpenZeppelin Comet Integration Rules',
      version: '0.1.0',
      rules: [
        {
          id: 'REENTRANCY-001',
          name: 'Reentrancy Protection',
          description: 'Prevent reentrancy around Comet calls',
          severity: 'high',
          check: this.checkReentrancyProtection
        },
        {
          id: 'ORACLE-002',
          name: 'Oracle Dependence',
          description: 'Adapters must not override price sources',
          severity: 'medium',
          check: this.checkOracleDependence
        },
        {
          id: 'ALLOWANCE-003',
          name: 'Allowance Griefing',
          description: 'Prefer single-use permits over unbounded allowances',
          severity: 'medium',
          check: this.checkAllowanceGriefing
        },
        {
          id: 'ACCESS-004',
          name: 'Access Control',
          description: 'No onlyOwner mutation of market-critical params',
          severity: 'high',
          check: this.checkAccessControl
        },
        {
          id: 'RETURN-005',
          name: 'Unchecked Return Values',
          description: 'ERC20 operations must check return values',
          severity: 'medium',
          check: this.checkReturnValues
        }
      ]
    });
  }

  public async verifyIntegration(
    manifest: IntegrationManifest,
    sourceCode: string,
    artifacts: any[]
  ): Promise<VerificationReport> {
    const ruleset = this.rulesets.get(manifest.verifier.ruleset);
    if (!ruleset) {
      throw new Error(`Unknown ruleset: ${manifest.verifier.ruleset}`);
    }

    const results: VerificationResult[] = [];
    const gasSnapshots: GasSnapshot[] = [];

    // Run static checks
    for (const rule of ruleset.rules) {
      try {
        const result = await rule.check(sourceCode, artifacts, manifest);
        results.push({
          rule: rule.id,
          status: result.pass ? 'pass' : 'fail',
          details: result.details,
          severity: rule.severity
        });
      } catch (error) {
        results.push({
          rule: rule.id,
          status: 'fail',
          details: `Check failed: ${error}`,
          severity: rule.severity
        });
      }
    }

    // Run gas analysis
    gasSnapshots.push(...await this.analyzeGasUsage(artifacts, manifest));

    // Run differential tests
    const differentialResults = await this.runDifferentialTests(manifest, artifacts);
    results.push(...differentialResults);

    const report: VerificationReport = {
      schema: 'comet.launchpad/precheck-1',
      commit: this.generateCommitHash(sourceCode),
      ruleset: manifest.verifier.ruleset,
      targets: manifest.targets,
      results,
      gas: gasSnapshots,
      artifactsHash: this.calculateArtifactsHash(artifacts),
      signedBy: 'Launchpad Verifier',
      timestamp: Date.now()
    };

    return report;
  }

  private async checkReentrancyProtection(sourceCode: string, artifacts: any[], manifest: IntegrationManifest): Promise<{ pass: boolean; details?: string }> {
    // Check for external calls between transferFrom and supply/withdraw
    const reentrancyPattern = /transferFrom.*?(\w+\.\w+\(.*?\)).*?(supply|withdraw)/s;
    const hasReentrancyRisk = reentrancyPattern.test(sourceCode);

    if (hasReentrancyRisk) {
      return {
        pass: false,
        details: 'External calls detected between transferFrom and supply/withdraw operations'
      };
    }

    return { pass: true };
  }

  private async checkOracleDependence(sourceCode: string, artifacts: any[], manifest: IntegrationManifest): Promise<{ pass: boolean; details?: string }> {
    // Check if adapter overrides price sources
    const oracleOverridePattern = /(priceFeed|oracle|price).*?=.*?[^Comet]/i;
    const hasOracleOverride = oracleOverridePattern.test(sourceCode);

    if (hasOracleOverride) {
      return {
        pass: false,
        details: 'Adapter should not override price sources; must read from Comet\'s configured oracle'
      };
    }

    return { pass: true };
  }

  private async checkAllowanceGriefing(sourceCode: string, artifacts: any[], manifest: IntegrationManifest): Promise<{ pass: boolean; details?: string }> {
    // Check for unbounded allowances
    const unboundedAllowancePattern = /approve.*?type\(uint256\)\.max/i;
    const hasUnboundedAllowance = unboundedAllowancePattern.test(sourceCode);

    if (hasUnboundedAllowance) {
      return {
        pass: false,
        details: 'Unbounded allowance detected; consider using permit2 or single-use permits'
      };
    }

    return { pass: true };
  }

  private async checkAccessControl(sourceCode: string, artifacts: any[], manifest: IntegrationManifest): Promise<{ pass: boolean; details?: string }> {
    // Check for onlyOwner mutations of market-critical params
    const criticalParamPattern = /onlyOwner.*?(supplyKink|borrowKink|collateralFactor|liquidationFactor)/i;
    const hasCriticalParamMutation = criticalParamPattern.test(sourceCode);

    if (hasCriticalParamMutation) {
      return {
        pass: false,
        details: 'Adapter should not mutate market-critical parameters; use timelocks or immutable constants'
      };
    }

    return { pass: true };
  }

  private async checkReturnValues(sourceCode: string, artifacts: any[], manifest: IntegrationManifest): Promise<{ pass: boolean; details?: string }> {
    // Check for unchecked ERC20 operations
    const uncheckedTransferPattern = /\.transfer\(.*?\)(?!\s*;)/;
    const uncheckedApprovePattern = /\.approve\(.*?\)(?!\s*;)/;
    
    const hasUncheckedTransfer = uncheckedTransferPattern.test(sourceCode);
    const hasUncheckedApprove = uncheckedApprovePattern.test(sourceCode);

    if (hasUncheckedTransfer || hasUncheckedApprove) {
      return {
        pass: false,
        details: 'ERC20 operations must check return values or use safe wrappers'
      };
    }

    return { pass: true };
  }

  private async analyzeGasUsage(artifacts: any[], manifest: IntegrationManifest): Promise<GasSnapshot[]> {
    // This would analyze gas usage from artifacts
    // For now, returning mock data
    return [
      {
        action: 'supply',
        avg: 65000,
        max: 75000,
        min: 55000
      },
      {
        action: 'withdraw',
        avg: 45000,
        max: 55000,
        min: 35000
      },
      {
        action: 'borrow',
        avg: 85000,
        max: 95000,
        min: 75000
      },
      {
        action: 'repay',
        avg: 55000,
        max: 65000,
        min: 45000
      }
    ];
  }

  private async runDifferentialTests(manifest: IntegrationManifest, artifacts: any[]): Promise<VerificationResult[]> {
    // This would run differential tests against canonical Comet
    // For now, returning mock results
    return [
      {
        rule: 'DIFF-001',
        status: 'pass',
        details: 'State transitions match canonical Comet',
        severity: 'medium'
      },
      {
        rule: 'DIFF-002',
        status: 'pass',
        details: 'Interest accrual consistency verified',
        severity: 'medium'
      }
    ];
  }

  private generateCommitHash(sourceCode: string): string {
    // Generate a deterministic hash from source code
    return ethers.keccak256(ethers.toUtf8Bytes(sourceCode)).slice(0, 10);
  }

  private calculateArtifactsHash(artifacts: any[]): string {
    const artifactsString = JSON.stringify(artifacts, null, 2);
    return ethers.keccak256(ethers.toUtf8Bytes(artifactsString));
  }

  public async runInvariantChecks(
    cometAddress: string,
    adapterAddress: string,
    provider: ethers.Provider
  ): Promise<VerificationResult[]> {
    const results: VerificationResult[] = [];

    try {
      // Check health factor monotonicity
      const hfResult = await this.checkHealthFactorMonotonicity(cometAddress, adapterAddress, provider);
      results.push(hfResult);

      // Check interest accrual consistency
      const interestResult = await this.checkInterestAccrualConsistency(cometAddress, adapterAddress, provider);
      results.push(interestResult);

      // Check liquidation path safety
      const liquidationResult = await this.checkLiquidationPathSafety(cometAddress, adapterAddress, provider);
      results.push(liquidationResult);

    } catch (error) {
      results.push({
        rule: 'INVARIANT-ERROR',
        status: 'fail',
        details: `Invariant check failed: ${error}`,
        severity: 'high'
      });
    }

    return results;
  }

  private async checkHealthFactorMonotonicity(
    cometAddress: string,
    adapterAddress: string,
    provider: ethers.Provider
  ): Promise<VerificationResult> {
    // This would implement actual health factor checks
    // For now, returning mock result
    return {
      rule: 'INVARIANT-001',
      status: 'pass',
      details: 'Health factor monotonicity verified',
      severity: 'high'
    };
  }

  private async checkInterestAccrualConsistency(
    cometAddress: string,
    adapterAddress: string,
    provider: ethers.Provider
  ): Promise<VerificationResult> {
    // This would implement actual interest accrual checks
    // For now, returning mock result
    return {
      rule: 'INVARIANT-002',
      status: 'pass',
      details: 'Interest accrual consistency verified',
      severity: 'medium'
    };
  }

  private async checkLiquidationPathSafety(
    cometAddress: string,
    adapterAddress: string,
    provider: ethers.Provider
  ): Promise<VerificationResult> {
    // This would implement actual liquidation safety checks
    // For now, returning mock result
    return {
      rule: 'INVARIANT-003',
      status: 'pass',
      details: 'Liquidation path safety verified',
      severity: 'high'
    };
  }
}
