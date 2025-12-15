import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // req.nextauth.token is populated by withAuth
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const userRole = token?.role as string | undefined;

    // 1. Protect /settings routes
    // Only SUPER_ADMIN and ADMIN can access settings
    if (path.startsWith("/settings")) {
      const allowedRoles = ["SUPER_ADMIN", "ADMIN"];
      if (!userRole || !allowedRoles.includes(userRole)) {
        // Redirect unauthorized users to dashboard
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    // 2. Protect /settings/user specifically for SUPER_ADMIN
    // If you have strict sub-routes, you can add them here
    if (path.startsWith("/settings/user")) {
      if (userRole !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/settings", req.url));
      }
    }
  },
  {
    callbacks: {
      // Ensure user is authenticated first
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/login",
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth/login (login page)
     * - auth/register (public registration)
     * - public (public files)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|auth/login|auth/register|public).*)",
  ],
};

