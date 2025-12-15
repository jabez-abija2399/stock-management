/**
 * API Route: POST /api/auth/register
 * 
 * Purpose: Register a new user in the system
 * Authentication: Not required (public endpoint)
 * 
 * Request Body:
 * {
 *   name: string,
 *   email: string,
 *   password: string,
 *   role: "SUPER_ADMIN" | "ADMIN" | "STAFF" | "VIEWER"
 * }
 * 
 * Returns: User object (without password) or error message
 * 
 * Security Notes:
 * - Password is hashed using bcrypt with 10 salt rounds
 * - Email uniqueness is enforced
 * - Password is NEVER returned in response
 */

import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { z } from "zod";

// Define validation schema using Zod
// This ensures all inputs are validated before processing
const registerSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF", "VIEWER"]),
});

export async function POST(req: Request) {
    try {
        // Parse JSON body from request
        const body = await req.json();

        // Validate request body against schema
        // If validation fails, safeParse returns success: false with errors
        const validation = registerSchema.safeParse(body);

        if (!validation.success) {
            // Extract first validation error message
            const errorMessage = validation.error.errors[0].message;

            // Return 400 Bad Request with error message
            return NextResponse.json(
                { error: errorMessage },
                { status: 400 }
            );
        }

        // Destructure validated data
        const { name, email, password, role } = validation.data;

        // Check if user with this email already exists
        // findUnique is efficient because email has a unique index in database
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            // Return 400 Bad Request if user exists
            return NextResponse.json(
                { error: "User already exists" },
                { status: 400 }
            );
        }

        // Hash password using bcrypt
        // - First parameter: plain text password
        // - Second parameter: salt rounds (10 is recommended balance of security/speed)
        // - Higher number = more secure but slower
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user in database
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,  // Store ONLY the hashed password
                role,
                updatedAt: new Date(),
            },
        });

        // SECURITY: Create response object WITHOUT password
        // Never send password (even hashed) to client
        const userResponse = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            createdAt: newUser.createdAt,
        };

        // Return success response with user data (no password)
        // 201 Created status indicates resource was successfully created
        return NextResponse.json(userResponse, { status: 201 });

    } catch (error) {
        // Log error for debugging (in production, use proper logger)
        console.error("Failed to register user", error);

        // Return generic error message to client
        // Don't expose internal error details for security
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}