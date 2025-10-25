import { NextRequest, NextResponse } from 'next/server';
import { FaucetService } from '@/services/faucet';
import { FaucetRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: FaucetRequest = await request.json();
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    
    const faucetService = FaucetService.getInstance();
    const result = await faucetService.requestFunds(body, clientIP);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Faucet API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ip = searchParams.get('ip') || 'unknown';
    const address = searchParams.get('address') || 'unknown';
    
    const faucetService = FaucetService.getInstance();
    const status = faucetService.getRateLimitStatus(ip, address);
    
    return NextResponse.json(status);
  } catch (error) {
    console.error('Faucet status API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
