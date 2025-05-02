import { jwtVerify, importX509 } from 'jose';

export interface JWTPayload {
  [key: string]: string | undefined;
  userId: string;
  email: string;
  role?: string;
}

export const verifyToken = async (token: string): Promise<JWTPayload | null> => {
  try {
    const response = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
    const data = await response.json();
    
    const jwtHeader = JSON.parse(Buffer.from(token.split('.')[0], 'base64').toString());
    const matchingKey = data[jwtHeader.kid];

    if (!matchingKey) throw new Error("No matching key found for token");

    const publicKey = await importX509(matchingKey, 'RS256');
    const { payload } = await jwtVerify(token, publicKey, {
      algorithms: ["RS256"],
      issuer: "https://securetoken.google.com/" + process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      audience: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });

    return {
      userId: payload.sub || '',
      email: payload.email as string || '',
      role: payload.role as string
    };
  } catch (error) {
    console.error("Token verification failed:", error);
    
    return null;
  }
};
