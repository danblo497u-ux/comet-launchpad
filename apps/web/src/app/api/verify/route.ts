import { NextRequest, NextResponse } from 'next/server';
import { VerificationEngine } from '@/services/verification-engine';
import { IntegrationManifest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { manifest, sourceCode, artifacts } = body;
    
    if (!manifest || !sourceCode) {
      return NextResponse.json(
        { error: 'Missing required fields: manifest, sourceCode' },
        { status: 400 }
      );
    }
    
    const verificationEngine = VerificationEngine.getInstance();
    const report = await verificationEngine.verifyIntegration(
      manifest as IntegrationManifest,
      sourceCode,
      artifacts || []
    );
    
    return NextResponse.json(report);
  } catch (error) {
    console.error('Verification API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
