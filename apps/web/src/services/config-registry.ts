import { CometMarket, ChainConfig } from '@/types';

/**
 * Config Registry Service
 * Stores canonical Comet deployments per chain, supported assets, price feeds, risk params
 */
export class ConfigRegistryService {
  private static instance: ConfigRegistryService;
  private markets: Map<number, CometMarket[]> = new Map();
  private chains: Map<number, ChainConfig> = new Map();

  private constructor() {
    this.initializeMarkets();
  }

  public static getInstance(): ConfigRegistryService {
    if (!ConfigRegistryService.instance) {
      ConfigRegistryService.instance = new ConfigRegistryService();
    }
    return ConfigRegistryService.instance;
  }

  private initializeMarkets(): void {
    // Base Mainnet
    this.addMarket(8453, {
      address: '0x46e6b214b524310cb732e4b3e8c0b8b5b7b1f8c9', // Base USDC market
      chainId: 8453,
      symbol: 'USDC',
      baseToken: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
      baseTokenSymbol: 'USDC',
      baseTokenDecimals: 6,
      priceFeed: '0x7e860EfFb38D9dA4C218aB261c8C5c8B5b7b1f8c9',
      governor: '0x1234567890123456789012345678901234567890',
      pauseGuardian: '0x1234567890123456789012345678901234567890',
      supplyKink: '800000000000000000',
      supplyPerYearInterestRateSlopeLow: '10000000000000000',
      supplyPerYearInterestRateSlopeHigh: '200000000000000000',
      supplyPerYearInterestRateBase: '5000000000000000',
      borrowKink: '800000000000000000',
      borrowPerYearInterestRateSlopeLow: '20000000000000000',
      borrowPerYearInterestRateSlopeHigh: '400000000000000000',
      borrowPerYearInterestRateBase: '10000000000000000',
      storeFrontPriceFactor: '1000000000000000000',
      trackingIndexScale: '1000000000000000000',
      baseTrackingBorrowSpeed: '1000000000000000000',
      baseTrackingSupplySpeed: '1000000000000000000',
      baseMinForRewards: '1000000000000000000',
      baseBorrowMin: '1000000000000000000',
      targetReserves: '1000000000000000000',
      assets: [
        {
          address: '0x4200000000000000000000000000000000000006', // WETH
          symbol: 'WETH',
          decimals: 18,
          priceFeed: '0x7e860EfFb38D9dA4C218aB261c8C5c8B5b7b1f8c9',
          borrowCollateralFactor: '800000000000000000',
          liquidateCollateralFactor: '900000000000000000',
          liquidationFactor: '950000000000000000',
          supplyCap: '1000000000000000000000000',
          borrowCap: '1000000000000000000000000'
        }
      ]
    });

    // Base Sepolia Testnet
    this.addMarket(84532, {
      address: '0x1234567890123456789012345678901234567890', // Test USDC market
      chainId: 84532,
      symbol: 'USDC',
      baseToken: '0x1234567890123456789012345678901234567890', // Test USDC
      baseTokenSymbol: 'USDC',
      baseTokenDecimals: 6,
      priceFeed: '0x1234567890123456789012345678901234567890',
      governor: '0x1234567890123456789012345678901234567890',
      pauseGuardian: '0x1234567890123456789012345678901234567890',
      supplyKink: '800000000000000000',
      supplyPerYearInterestRateSlopeLow: '10000000000000000',
      supplyPerYearInterestRateSlopeHigh: '200000000000000000',
      supplyPerYearInterestRateBase: '5000000000000000',
      borrowKink: '800000000000000000',
      borrowPerYearInterestRateSlopeLow: '20000000000000000',
      borrowPerYearInterestRateSlopeHigh: '400000000000000000',
      borrowPerYearInterestRateBase: '10000000000000000',
      storeFrontPriceFactor: '1000000000000000000',
      trackingIndexScale: '1000000000000000000',
      baseTrackingBorrowSpeed: '1000000000000000000',
      baseTrackingSupplySpeed: '1000000000000000000',
      baseMinForRewards: '1000000000000000000',
      baseBorrowMin: '1000000000000000000',
      targetReserves: '1000000000000000000',
      assets: []
    });

    // Initialize chain configs
    this.chains.set(8453, {
      chainId: 8453,
      name: 'Base',
      rpcUrl: 'https://mainnet.base.org',
      explorerUrl: 'https://basescan.org',
      nativeCurrency: {
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18
      },
      cometMarkets: this.markets.get(8453) || []
    });

    this.chains.set(84532, {
      chainId: 84532,
      name: 'Base Sepolia',
      rpcUrl: 'https://sepolia.base.org',
      explorerUrl: 'https://sepolia.basescan.org',
      nativeCurrency: {
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18
      },
      cometMarkets: this.markets.get(84532) || []
    });
  }

  private addMarket(chainId: number, market: CometMarket): void {
    if (!this.markets.has(chainId)) {
      this.markets.set(chainId, []);
    }
    this.markets.get(chainId)!.push(market);
  }

  public getMarkets(chainId: number): CometMarket[] {
    return this.markets.get(chainId) || [];
  }

  public getMarket(chainId: number, address: string): CometMarket | undefined {
    const markets = this.getMarkets(chainId);
    return markets.find(market => market.address.toLowerCase() === address.toLowerCase());
  }

  public getAssets(chainId: number, marketAddress: string): any[] {
    const market = this.getMarket(chainId, marketAddress);
    return market?.assets || [];
  }

  public getChainConfig(chainId: number): ChainConfig | undefined {
    return this.chains.get(chainId);
  }

  public getAllChains(): ChainConfig[] {
    return Array.from(this.chains.values());
  }

  public async verifyMarketBytecode(chainId: number, address: string): Promise<boolean> {
    // This would implement actual bytecode verification
    // For now, returning true as placeholder
    return true;
  }

  public async updateMarketConfig(chainId: number, market: CometMarket): Promise<void> {
    const existingMarkets = this.getMarkets(chainId);
    const index = existingMarkets.findIndex(m => m.address === market.address);
    
    if (index >= 0) {
      existingMarkets[index] = market;
    } else {
      existingMarkets.push(market);
    }
    
    this.markets.set(chainId, existingMarkets);
  }
}
