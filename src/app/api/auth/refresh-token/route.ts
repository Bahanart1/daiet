import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { createCustomToken } from '@/lib/firebase-admin';

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    
    // Verify the ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    // Create a new custom token with 24 hour expiration
    const customToken = await createCustomToken(decodedToken.uid);
    
    return NextResponse.json({ customToken });
  } catch (error) {
    console.error('Error refreshing token:', error);
    return NextResponse.json(
      { error: 'Failed to refresh token' },
      { status: 401 }
    );
  }
} 