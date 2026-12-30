import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { requireRole, type Role } from "@/lib/auth/roles";

/**
 * Role checks for API routes and server actions.
 *
 * The middleware only checks that someone is signed in, and server actions can
 * be called from any page, so each one has to check the role itself.
 */

/** For API routes. Returns an error response, or null when the user may go on. */
export async function denyUnless(role: Role): Promise<NextResponse | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!requireRole(session, role)) {
    return NextResponse.json(
      { error: "You don't have permission to perform this action" },
      { status: 403 }
    );
  }
  return null;
}

/** For server actions. Returns the signed-in user, or null when not allowed. */
export async function getUserWithRole(role: Role) {
  const session = await getServerSession(authOptions);
  return session?.user && requireRole(session, role) ? session.user : null;
}

export const NOT_ALLOWED = {
  success: false as const,
  error: "You don't have permission to perform this action",
};
