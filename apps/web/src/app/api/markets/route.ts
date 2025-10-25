import { NextRequest, NextResponse } from 'next/server';
import { ConfigRegistryService } from '@/services/config-registry';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chainId = searchParams.get('chainId');
    const address = searchParams.get('address');
    
    const configRegistry = ConfigRegistryService.getInstance();
    
    if (address) {
      // Get specific market
      const market = configRegistry.getMarket(parseInt(chainId || '0'), address);
      if (!market) {
        return NextResponse.json(
          { error: 'Market not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(market);
    } else if (chainId) {
      // Get markets for specific chain
      const markets = configRegistry.getMarkets(parseInt(chainId));
      return NextResponse.json(markets);
    } else {
      // Get all chains
      const chains = configRegistry.getAllChains();
      return NextResponse.json(chains);
    }
  } catch (error) {
    console.error('Markets API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
