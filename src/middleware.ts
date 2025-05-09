import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './utils/jwt';

export async function middleware(req: NextRequest) {
  try {
    const token = req.cookies.get('authToken')?.value;
    const { pathname } = req.nextUrl;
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
      try {
        const decodedToken = await verifyToken(token);

        if (!decodedToken && isProtected) {
          const loginUrl = new URL("/session-expired", req.url);
          loginUrl.searchParams.set("callbackUrl", pathname);
          console.log("Token geçersiz, yönlendiriliyor:", loginUrl.toString());
          return NextResponse.redirect(loginUrl);
        }

        if (decodedToken) {
          const currentTime = Math.floor(Date.now() / 1000);
          const tokenExp = Number(decodedToken.exp);
          const tokenIat = Number(decodedToken.iat);
          if (tokenExp && tokenExp < currentTime) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("callbackUrl", pathname);
            loginUrl.searchParams.set("expired", "true");

            const response = NextResponse.redirect(loginUrl);
            response.cookies.delete('authToken');
            response.headers.set('x-token-expired', 'true');
            return response;
          }

          if (tokenIat && tokenIat > currentTime) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("error", "invalid_token");
            return NextResponse.redirect(loginUrl);
          }

          if (tokenExp && (tokenExp - currentTime) < 300) {
            const response = NextResponse.next();
            response.headers.set('x-token-expiring', 'true');
            return response;
          }

          if (isAuthPage) {
            return NextResponse.redirect(new URL("/dashboard", req.url));
          }
        }
      } catch (error) {
        console.error("Token validation error:", error);
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("error", "token_error");
        return NextResponse.redirect(loginUrl);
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
    "/session-expired",

    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
