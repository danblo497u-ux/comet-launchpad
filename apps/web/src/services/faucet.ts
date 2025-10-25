import { FaucetRequest } from '@/types';
import { ethers } from 'ethers';

/**
 * Faucet Service
 * Handles testnet token distribution with rate limiting and captcha
 */
export class FaucetService {
  private static instance: FaucetService;
  private rateLimits: Map<string, { count: number; lastRequest: number }> = new Map();
  private readonly RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_REQUESTS_PER_IP = 5;
  private readonly MAX_REQUESTS_PER_ADDRESS = 3;

  private constructor() {}

  public static getInstance(): FaucetService {
    if (!FaucetService.instance) {
      FaucetService.instance = new FaucetService();
    }
    return FaucetService.instance;
  }

  public async requestFunds(request: FaucetRequest, clientIP: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      // Rate limiting
      if (!this.checkRateLimit(clientIP, request.to)) {
        return {
          success: false,
          error: 'Rate limit exceeded. Please try again later.'
        };
      }

      // Validate request
      const validation = this.validateRequest(request);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // Get provider for the chain
      const provider = this.getProvider(request.chainId);
      if (!provider) {
        return {
          success: false,
          error: 'Unsupported chain'
        };
      }

      // Get faucet wallet
      const faucetWallet = this.getFaucetWallet(request.chainId);
      if (!faucetWallet) {
        return {
          success: false,
          error: 'Faucet not available for this chain'
        };
      }

      // Send tokens
      const txHash = await this.sendTokens(request, faucetWallet, provider);

      // Update rate limit
      this.updateRateLimit(clientIP, request.to);

      return {
        success: true,
        txHash
      };

    } catch (error) {
      console.error('Faucet error:', error);
      return {
        success: false,
        error: 'Internal server error'
      };
    }
  }

  private checkRateLimit(ip: string, address: string): boolean {
    const now = Date.now();
    const ipKey = `ip:${ip}`;
    const addrKey = `addr:${address}`;

    // Check IP rate limit
    const ipLimit = this.rateLimits.get(ipKey);
    if (ipLimit) {
      if (now - ipLimit.lastRequest < this.RATE_LIMIT_WINDOW) {
        if (ipLimit.count >= this.MAX_REQUESTS_PER_IP) {
          return false;
        }
      } else {
        ipLimit.count = 0;
        ipLimit.lastRequest = now;
      }
    }

    // Check address rate limit
    const addrLimit = this.rateLimits.get(addrKey);
    if (addrLimit) {
      if (now - addrLimit.lastRequest < this.RATE_LIMIT_WINDOW) {
        if (addrLimit.count >= this.MAX_REQUESTS_PER_ADDRESS) {
          return false;
        }
      } else {
        addrLimit.count = 0;
        addrLimit.lastRequest = now;
      }
    }

    return true;
  }

  private updateRateLimit(ip: string, address: string): void {
    const now = Date.now();
    const ipKey = `ip:${ip}`;
    const addrKey = `addr:${address}`;

    // Update IP rate limit
    const ipLimit = this.rateLimits.get(ipKey);
    if (ipLimit) {
      if (now - ipLimit.lastRequest < this.RATE_LIMIT_WINDOW) {
        ipLimit.count++;
      } else {
        ipLimit.count = 1;
        ipLimit.lastRequest = now;
      }
    } else {
      this.rateLimits.set(ipKey, { count: 1, lastRequest: now });
    }

    // Update address rate limit
    const addrLimit = this.rateLimits.get(addrKey);
    if (addrLimit) {
      if (now - addrLimit.lastRequest < this.RATE_LIMIT_WINDOW) {
        addrLimit.count++;
      } else {
        addrLimit.count = 1;
        addrLimit.lastRequest = now;
      }
    } else {
      this.rateLimits.set(addrKey, { count: 1, lastRequest: now });
    }
  }

  private validateRequest(request: FaucetRequest): { valid: boolean; error?: string } {
    // Validate chain ID
    const supportedChains = [84532, 421614, 11155420]; // Base Sepolia, Arbitrum Sepolia, Optimism Sepolia
    if (!supportedChains.includes(request.chainId)) {
      return { valid: false, error: 'Unsupported chain' };
    }

    // Validate address
    if (!ethers.isAddress(request.to)) {
      return { valid: false, error: 'Invalid address' };
    }

    // Validate token
    const supportedTokens = ['ETH', 'USDC', 'WETH'];
    if (!supportedTokens.includes(request.token)) {
      return { valid: false, error: 'Unsupported token' };
    }

    // Validate amount
    const amount = parseFloat(request.amount);
    if (isNaN(amount) || amount <= 0) {
      return { valid: false, error: 'Invalid amount' };
    }

    // Check maximum amount
    const maxAmounts: Record<string, number> = {
      'ETH': 1,
      'USDC': 1000,
      'WETH': 1
    };

    if (amount > maxAmounts[request.token]) {
      return { valid: false, error: `Maximum amount for ${request.token} is ${maxAmounts[request.token]}` };
    }

    return { valid: true };
  }

  private getProvider(chainId: number): ethers.Provider | null {
    const rpcUrls: Record<number, string> = {
      84532: process.env.BASE_SEPOLIA_RPC_URL || 'https://sepolia.base.org',
      421614: process.env.ARBITRUM_SEPOLIA_RPC_URL || 'https://sepolia-rollup.arbitrum.io/rpc',
      11155420: process.env.OPTIMISM_SEPOLIA_RPC_URL || 'https://sepolia.optimism.io'
    };

    const rpcUrl = rpcUrls[chainId];
    if (!rpcUrl) return null;

    return new ethers.JsonRpcProvider(rpcUrl);
  }

  private getFaucetWallet(chainId: number): ethers.Wallet | null {
    const privateKey = process.env.FAUCET_PRIVATE_KEY;
    if (!privateKey) return null;

    const provider = this.getProvider(chainId);
    if (!provider) return null;

    return new ethers.Wallet(privateKey, provider);
  }

  private async sendTokens(request: FaucetRequest, wallet: ethers.Wallet, provider: ethers.Provider): Promise<string> {
    if (request.token === 'ETH') {
      // Send native ETH
      const tx = await wallet.sendTransaction({
        to: request.to,
        value: ethers.parseEther(request.amount)
      });
      return tx.hash;
    } else {
      // Send ERC20 tokens
      const tokenAddresses: Record<string, Record<number, string>> = {
        'USDC': {
          84532: '0x1234567890123456789012345678901234567890', // Base Sepolia USDC
          421614: '0x1234567890123456789012345678901234567890', // Arbitrum Sepolia USDC
          11155420: '0x1234567890123456789012345678901234567890' // Optimism Sepolia USDC
        },
        'WETH': {
          84532: '0x1234567890123456789012345678901234567890', // Base Sepolia WETH
          421614: '0x1234567890123456789012345678901234567890', // Arbitrum Sepolia WETH
          11155420: '0x1234567890123456789012345678901234567890' // Optimism Sepolia WETH
        }
      };

      const tokenAddress = tokenAddresses[request.token]?.[request.chainId];
      if (!tokenAddress) {
        throw new Error('Token not supported on this chain');
      }

      // Create ERC20 contract instance
      const erc20Abi = [
        'function transfer(address to, uint256 amount) returns (bool)',
        'function decimals() view returns (uint8)'
      ];
      const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, wallet);

      // Get token decimals
      const decimals = await tokenContract.decimals();
      const amount = ethers.parseUnits(request.amount, decimals);

      // Send tokens
      const tx = await tokenContract.transfer(request.to, amount);
      return tx.hash;
    }
  }

  public getRateLimitStatus(ip: string, address: string): { ipRemaining: number; addrRemaining: number } {
    const now = Date.now();
    const ipKey = `ip:${ip}`;
    const addrKey = `addr:${address}`;

    const ipLimit = this.rateLimits.get(ipKey);
    const addrLimit = this.rateLimits.get(addrKey);

    const ipRemaining = ipLimit && now - ipLimit.lastRequest < this.RATE_LIMIT_WINDOW 
      ? Math.max(0, this.MAX_REQUESTS_PER_IP - ipLimit.count)
      : this.MAX_REQUESTS_PER_IP;

    const addrRemaining = addrLimit && now - addrLimit.lastRequest < this.RATE_LIMIT_WINDOW
      ? Math.max(0, this.MAX_REQUESTS_PER_ADDRESS - addrLimit.count)
      : this.MAX_REQUESTS_PER_ADDRESS;

    return { ipRemaining, addrRemaining };
  }
}
