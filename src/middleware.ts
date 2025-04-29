import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './utils/jwt';
export async function middleware(req: NextRequest) {
  try {
    const token = req.cookies.get('authToken')?.value;
    const { pathname } = req.nextUrl;
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';

    console.log(`Request from IP: ${ip} to path: ${pathname}`);

    const isProtected =
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/onboarding");
    const isAuthPage =
      pathname.startsWith("/login") || pathname.startsWith("/signup");
    if (!token && isProtected) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (token) {
      const decodedToken = await verifyToken(token);

      if (!decodedToken && isProtected) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }

      if (decodedToken && decodedToken.exp && Number(decodedToken.exp) < Math.floor(Date.now() / 1000)) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        loginUrl.searchParams.set("expired", "true");

        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete('authToken');
        response.headers.set('x-token-expired', 'true');
        return response;
      }

      if (decodedToken && isAuthPage) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }
    return NextResponse.next();
  } catch (error) {
    console.error("❌ Middleware Error:", error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/login",
    "/signup",
    "/api/:path*",
    "/onboarding/:path*",
  ],
};
