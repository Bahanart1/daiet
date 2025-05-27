import { NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { createCustomToken } from '@/lib/firebase-admin';

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    const decodedToken = await adminAuth.verifyIdToken(idToken);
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