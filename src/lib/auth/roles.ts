/**
 * Authorization Utility
 * 
 * Purpose: Provide role-based access control (RBAC) for API routes
 * 
 * Role Hierarchy (from highest to lowest):
 * 1. SUPER_ADMIN - Full access to everything
 * 2. ADMIN - Can manage users, products, stock
 * 3. STAFF - Can manage products and stock, cannot manage users
 * 4. VIEWER - Read-only access
 * 
 * Usage Example:
 * ```typescript
 * const session = await getServerSession(authOptions);
 * if (!requireRole(session, "ADMIN")) {
 *   return NextResponse.json({ error: "Forbidden" }, { status: 403 });
 * }
 * ```
 */

import { Session } from "next-auth";

// Define the role hierarchy
// Each role inherits permissions from roles below it
export const ROLES = {
    SUPER_ADMIN: 4,  // Highest level - can do anything
    ADMIN: 3,        // Can manage most things
    STAFF: 2,        // Can manage products and stock
    VIEWER: 1,       // Can only view data
} as const;

// Type for valid role names
export type Role = keyof typeof ROLES;

/**
 * Check if user has required role or higher
 * 
 * @param session - NextAuth session object
 * @param requiredRole - Minimum role required
 * @returns true if user has permission, false otherwise
 * 
 * Example:
 * requireRole(session, "ADMIN") returns true for ADMIN and SUPER_ADMIN
 * requireRole(session, "ADMIN") returns false for STAFF and VIEWER
 */
export function requireRole(session: Session | null, requiredRole: Role): boolean {
    // If no session, user is not logged in
    if (!session?.user?.role) {
        return false;
    }

    // Get numeric level of user's role
    const userRoleLevel = ROLES[session.user.role as Role];

    // Get numeric level of required role
    const requiredRoleLevel = ROLES[requiredRole];

    // Check if user's role level is >= required level
    // Example: ADMIN (3) >= STAFF (2) returns true
    return userRoleLevel >= requiredRoleLevel;
}

/**
 * Check if user has exact role (not checking hierarchy)
 * 
 * @param session - NextAuth session object
 * @param role - Exact role to check
 * @returns true if user has this exact role
 */
export function hasExactRole(session: Session | null, role: Role): boolean {
    return session?.user?.role === role;
}

/**
 * Check if user is authenticated (has any valid session)
 * 
 * @param session - NextAuth session object
 * @returns true if user is logged in
 */
export function isAuthenticated(session: Session | null): boolean {
    return !!session?.user;
}
