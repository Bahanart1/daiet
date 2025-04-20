import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  try {
    const token = req.cookies.get('authToken')?.value;
    const { pathname } = req.nextUrl;

    console.log("✅ MIDDLEWARE ÇALIŞTI:", req.nextUrl.pathname);

    const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/profile");
    const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");
    if (!token && isProtected) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (token && isAuthPage) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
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
    "/api/:path*"
  ],
};
