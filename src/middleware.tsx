import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/auth/login",
  },
  callbacks: {
    authorized: ({ token }) => !!token, // block all if not logged in
  },
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth/login (login page only)
     * - public (public files)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|auth/login|auth/register|public).*)",
  ],
};


// matcher: [
//   /*
//    * Match all request paths except for the ones starting with:
//    * - api/auth (NextAuth API routes)
//    * - _next/static (static files)
//    * - _next/image (image optimization files)
//    * - favicon.ico (favicon file)
//    * - auth/login (login page)
//    * - auth/register (register page)
//    * - public (public files)
//    */
//   "/((?!api/auth|_next/static|_next/image|favicon.ico|auth/login|auth/register|public).*)",
// ],

